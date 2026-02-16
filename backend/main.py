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

class ChatRequest(BaseModel):
    message: str

class ProjectInfo(BaseModel):
    name: str
    owner: str
    url: str
    stars: int
    language: str
    difficulty: str
    match_score: int
    is_dead: bool
    explanation: dict

class ChatResponse(BaseModel):
    intent: dict
    projects: List[ProjectInfo]

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/chat", response_model=ChatResponse)
def chat_endpoint(request: ChatRequest):
    # 1. Extract intent
    intent = IntentExtractor.extract(request.message)
    
    # 2. Search GitHub
    repos = github_service.search_repositories(intent["search_query"])
    
    # 3. Analyze and Enrich projects
    enriched_projects = []
    print(f"DEBUG: Enriching {len(repos)} repos")
    for i, repo in enumerate(repos):
        try:
            print(f"DEBUG: Processing repo {i+1}/{len(repos)}: {repo['name']}")
            # Get last commit to check if dead
            last_commit = github_service.get_last_commit(repo["owner"]["login"], repo["name"])
            is_dead = ProjectAnalyzer.is_dead(repo, last_commit)
            
            difficulty = ProjectAnalyzer.estimate_difficulty(repo)
            match_score = ProjectAnalyzer.calculate_match_score(repo, intent["keywords"])
            explanation = ProjectExplainer.generate_explanation(repo, difficulty)
            
            enriched_projects.append({
                "name": repo["name"],
                "owner": repo["owner"]["login"],
                "url": repo["html_url"],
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
    print(f"DEBUG: Returning {len(enriched_projects)} enriched projects")
    
    return {
        "intent": intent,
        "projects": enriched_projects
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
