from datetime import datetime, timezone

class ProjectAnalyzer:
    @staticmethod
    def estimate_difficulty(repo_data: dict) -> str:
        # Heuristics for difficulty
        stars = repo_data.get("stargazers_count", 0)
        size = repo_data.get("size", 0)
        has_pages = repo_data.get("has_pages", False)
        
        # Simple heuristic points
        points = 0
        if size > 5000: points += 2  # Large size
        if size > 20000: points += 2 # Very large
        if stars > 1000: points += 1 # Popular often means complex
        
        if points <= 1:
            return "Beginner"
        elif points <= 3:
            return "Intermediate"
        else:
            return "Advanced"

    @staticmethod
    def is_dead(repo_data: dict, last_commit_date: str) -> bool:
        if not last_commit_date:
            return True
        
        try:
            # GitHub date format: 2024-02-15T22:45:37Z
            last_date = datetime.strptime(last_commit_date, "%Y-%m-%dT%H:%M:%SZ").replace(tzinfo=timezone.utc)
            now = datetime.now(timezone.utc)
            diff = (now - last_date).days
            
            # If no commit in 1 year (365 days), consider it dead
            return diff > 365
        except Exception:
            return False

    @staticmethod
    def calculate_match_score(repo_data: dict, query_keywords: list) -> int:
        description = (repo_data.get("description") or "").lower()
        name = repo_data.get("name", "").lower()
        topics = [t.lower() for t in repo_data.get("topics", [])]
        
        score = 0
        total_keywords = len(query_keywords)
        if total_keywords == 0: return 0

        for keyword in query_keywords:
            keyword = keyword.lower()
            if keyword in name: score += 40
            if keyword in description: score += 30
            if keyword in topics: score += 30

        # Normalize to 100
        final_score = min(100, score // total_keywords if total_keywords > 0 else 0)
        return final_score
