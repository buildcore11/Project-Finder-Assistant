from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

from services.github_service import GitHubService
from logic.intent_extractor import IntentExtractor
from logic.analyzer import ProjectAnalyzer
from logic.explainer import ProjectExplainer

app = FastAPI(title="AI Project Finder API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

github_service = GitHubService()

import uuid
from datetime import datetime

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = None

class ProjectInfo(BaseModel):
    name: str
    owner: str
    url: str
    description: Optional[str] = None
    stars: int
    language: str
    difficulty: str
    match_score: int
    is_dead: bool
    explanation: dict

class ChatResponse(BaseModel):
    conversation_id: str
    intent: dict
    projects: List[ProjectInfo]
    assistant_message: Optional[str] = None

# In-memory storage for demonstration (can be moved to a file/DB later)
conversations = {}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.get("/conversations")
def list_conversations():
    return [
        {"id": cid, "title": data["title"], "updated_at": data["updated_at"]}
        for cid, data in conversations.items()
    ]

@app.get("/conversations/{conversation_id}")
def get_conversation(conversation_id: str):
    if conversation_id not in conversations:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversations[conversation_id]

@app.delete("/conversations/{conversation_id}")
def delete_conversation(conversation_id: str):
    if conversation_id in conversations:
        del conversations[conversation_id]
        return {"status": "success"}
    raise HTTPException(status_code=404, detail="Conversation not found")

@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    # 1. Manage Conversation ID
    conv_id = request.conversation_id or str(uuid.uuid4())
    if conv_id not in conversations:
        conversations[conv_id] = {
            "title": request.message[:30] + "..." if len(request.message) > 30 else request.message,
            "messages": [],
            "updated_at": datetime.now().isoformat()
        }
    
    # 2. Extract intent
    intent = IntentExtractor.extract(request.message)
    
    assistant_message = None
    enriched_projects = []

    # 3. Handle non-search intents
    if intent["intent_type"] != "PROJECT_SEARCH":
        assistant_message = intent.get("message")
    else:
        # 4. Search GitHub (Standard Logic)
        repos = github_service.search_repositories(intent["search_query"])
        
        # 5. Analyze and Enrich projects
        print(f"DEBUG: Enriching {len(repos)} repos")
        for i, repo in enumerate(repos):
            try:
                # Get last commit to check if dead
                last_commit = github_service.get_last_commit(repo["owner"]["login"], repo["name"])
                is_dead = ProjectAnalyzer.is_dead(repo, last_commit)
                
                difficulty = ProjectAnalyzer.estimate_difficulty(repo)
                match_score = ProjectAnalyzer.calculate_match_score(repo, intent["keywords"])
                explanation = ProjectExplainer.generate_explanation(repo, difficulty, intent)
                
                enriched_projects.append({
                    "name": repo["name"],
                    "owner": repo["owner"]["login"],
                    "url": repo["html_url"],
                    "description": repo.get("description"),
                    "stars": repo["stargazers_count"],
                    "language": repo.get("language") or "Mixed",
                    "difficulty": difficulty,
                    "match_score": match_score,
                    "is_dead": is_dead,
                    "explanation": explanation
                })
            except Exception as e:
                print(f"DEBUG: ERROR processing repo {repo.get('name')}: {str(e)}")
        
        # Sort by match score
        enriched_projects.sort(key=lambda x: x["match_score"], reverse=True)
        assistant_message = f"I found {len(enriched_projects)} relevant projects for your request."

    # 6. Save history
    conversations[conv_id]["messages"].append({"role": "user", "content": request.message})
    conversations[conv_id]["messages"].append({
        "role": "assistant", 
        "content": assistant_message,
        "projects": enriched_projects if intent["intent_type"] == "PROJECT_SEARCH" else None
    })
    conversations[conv_id]["updated_at"] = datetime.now().isoformat()
    
    return {
        "conversation_id": conv_id,
        "intent": intent,
        "projects": enriched_projects,
        "assistant_message": assistant_message
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
