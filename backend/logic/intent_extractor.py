import re

class IntentExtractor:
    @staticmethod
    def extract(user_input: str) -> dict:
        user_input_raw = user_input.strip()
        user_input = user_input.lower().strip()
        
        # 1. Detect Greetings
        greetings = ["hi", "hello", "hey", "hola", "greetings", "good morning", "good afternoon", "good evening"]
        if any(user_input == g or user_input.startswith(g + " ") for g in greetings):
            return {
                "intent_type": "GREETING",
                "message": "Hello! I'm your AI Project Finder Assistant. I can help you find GitHub projects based on tech stack, difficulty, or project type. What are you looking for today?",
                "tech_stack": [],
                "difficulty": "Intermediate",
                "search_query": "",
                "keywords": []
            }

        # Simple rule-based extraction
        tech_keywords = ["python", "javascript", "react", "next.js", "java", "cpp", "c++", "rust", "go", "swift", "kotlin", "node", "ai", "ml", "web", "android", "ios"]
        
        found_tech = [tech for tech in tech_keywords if tech in user_input]
        
        # Default level mapping
        level = "Intermediate"
        if any(w in user_input for w in ["beginner", "easy", "simple", "junior"]):
            level = "Beginner"
        elif any(w in user_input for w in ["advanced", "hard", "complex", "pro", "expert"]):
            level = "Advanced"
            
        # Extract keywords for GitHub search
        words = re.findall(r'\w+', user_input)
        stopwords = ["i", "want", "find", "a", "project", "in", "on", "with", "for", "to", "the", "need", "looking", "help", "me", "show"]
        search_keywords = [w for w in words if w not in stopwords and len(w) >= 2]
        
        # 2. Detect Unrelated Inputs
        # If no tech and no clear project intent, and input is short or doesn't match patterns
        if not found_tech and len(search_keywords) < 1:
            return {
                "intent_type": "UNRELATED",
                "message": "I'm not quite sure how to help with that. Could you tell me about a specific programming language or project type you're interested in? (e.g., 'Python AI projects')",
                "tech_stack": [],
                "difficulty": level,
                "search_query": "",
                "keywords": []
            }

        # 3. Detect Vague Inputs
        # If tech is found but no specific project description
        if found_tech and len(search_keywords) <= len(found_tech):
             return {
                "intent_type": "VAGUE",
                "message": f"I see you're interested in {', '.join(found_tech)}. To give you better results, could you specify a project type? (e.g., '{found_tech[0]} web scraper' or 'simple {found_tech[0]} game')",
                "tech_stack": found_tech,
                "difficulty": level,
                "search_query": " ".join(found_tech),
                "keywords": found_tech
            }

        return {
            "intent_type": "PROJECT_SEARCH",
            "tech_stack": found_tech,
            "difficulty": level,
            "search_query": " ".join(search_keywords) if search_keywords else user_input,
            "keywords": search_keywords
        }
