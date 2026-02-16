import re

class IntentExtractor:
    @staticmethod
    def extract(user_input: str) -> dict:
        user_input = user_input.lower()
        
        # Simple rule-based extraction
        tech_keywords = ["python", "javascript", "react", "next.js", "java", "cpp", "c++", "rust", "go", "swift", "kotlin", "node", "ai", "ml", "web", "android", "ios"]
        levels = ["beginner", "junior", "intermediate", "expert", "advanced", "pro"]
        types = ["college", "final year", "hobby", "portfolio", "practice"]
        
        found_tech = [tech for tech in tech_keywords if tech in user_input]
        
        # Default level mapping
        level = "Intermediate"
        if any(w in user_input for w in ["beginner", "easy", "simple", "junior"]):
            level = "Beginner"
        elif any(w in user_input for w in ["advanced", "hard", "complex", "pro", "expert"]):
            level = "Advanced"
            
        # Extract keywords for GitHub search (remove common words)
        words = re.findall(r'\w+', user_input)
        # Added 'on' to stopwords, and lowered min length to 2 to catch "ai"
        stopwords = ["i", "want", "find", "a", "project", "in", "on", "with", "for", "to", "the", "need", "looking", "help", "me", "show"]
        search_keywords = [w for w in words if w not in stopwords and len(w) >= 2]
        
        return {
            "tech_stack": found_tech,
            "difficulty": level,
            "search_query": " ".join(search_keywords) if search_keywords else user_input,
            "keywords": search_keywords
        }
