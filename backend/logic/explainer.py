class ProjectExplainer:
    @staticmethod
    def generate_explanation(repo_data: dict, difficulty: str, intent: dict = None, use_llm: bool = False) -> dict:
        name = repo_data.get("name", "this project")
        language = repo_data.get("language", "various technologies")
        stars = repo_data.get("stargazers_count", 0)
        
        tech_context = ""
        if intent and intent.get("tech_stack"):
            tech_context = f" involving {', '.join(intent['tech_stack'])}"
        
        # Rule-based fallback templates (Guaranteed to work)
        learn_templates = {
            "Beginner": f"You will learn the core fundamentals of {language}{tech_context}. It provides a clean structure for learning how to build functional projects from scratch.",
            "Intermediate": f"This project dives into {language} application architecture{tech_context}, focusing on efficient logic patterns and component reusability.",
            "Advanced": f"You'll explore professional-grade system design using {language}{tech_context}, including optimization and high-performance coding standards."
        }
        
        match_templates = {
            "Beginner": f"This matches your request because it uses {language} and offers a clear, well-documented codebase that is approachable for beginners.",
            "Intermediate": f"It perfectly aligns with your requirements by implementing real-world {language} features with a complexity level that encourages growth.",
            "Advanced": f"This is an ideal match as it demonstrates a robust, production-ready {language} implementation with advanced patterns you're looking for."
        }

        # Suggestion
        suggestions = [
            "Add a Dockerfile for easier deployment.",
            "Write more comprehensive unit tests.",
            "Improve the UI with modern CSS frameworks.",
            "Add a CI/CD pipeline for automated builds.",
            "Implement a more robust error handling layer."
        ]
        
        import random
        suggestion = random.choice(suggestions)

        base_explanation = {
            "what_you_will_learn": learn_templates.get(difficulty, learn_templates["Beginner"]),
            "why_it_matches": match_templates.get(difficulty, match_templates["Beginner"]),
            "improvement_suggestion": suggestion
        }

        # Optional LLM Integration Hook
        if use_llm:
            try:
                # This is where the open-source LLM API call would happen.
                # For now, it just returns the base explanation.
                # If the call fails, it automatically uses the base_explanation.
                pass 
            except Exception:
                pass

        return base_explanation
