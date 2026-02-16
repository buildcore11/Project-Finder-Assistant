class ProjectExplainer:
    @staticmethod
    def generate_explanation(repo_data: dict, difficulty: str) -> dict:
        name = repo_data.get("name", "this project")
        language = repo_data.get("language", "various technologies")
        stars = repo_data.get("stargazers_count", 0)
        
        # What you'll learn templates
        learn_templates = {
            "Beginner": f"You will learn the fundamentals of {language} and how to structure a clean, functional project. With {stars} stars, this is a well-regarded starting point.",
            "Intermediate": f"This project will help you dive deeper into {language} application architecture, efficient dependency management, and real-world logic patterns.",
            "Advanced": f"You'll explore complex system design, high-performance {language} code, and advanced architectural patterns used in professional-grade software."
        }
        
        # Why it matches templates
        match_templates = {
            "Beginner": f"This project is perfect for your skill level because it provides a clear codebase without overwhelming complexity.",
            "Intermediate": f"It offers a solid balance of features and code depth, making it an ideal challenge for someone with your experience.",
            "Advanced": f"It matches your requirements by providing a robust, high-scale implementation that demonstrates professional best practices."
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

        return {
            "what_you_will_learn": learn_templates.get(difficulty, learn_templates["Beginner"]),
            "why_it_matches": match_templates.get(difficulty, match_templates["Beginner"]),
            "improvement_suggestion": suggestion
        }
