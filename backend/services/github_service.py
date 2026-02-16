import os
import requests
from dotenv import load_dotenv

load_dotenv()

GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")

class GitHubService:
    def __init__(self):
        self.headers = {
            "Authorization": f"token {GITHUB_TOKEN}",
            "Accept": "application/vnd.github.v3+json"
        } if GITHUB_TOKEN else {}
        self.base_url = "https://api.github.com"

    def search_repositories(self, query: str, sort="stars", order="desc", per_page=10):
        url = f"{self.base_url}/search/repositories"
        params = {
            "q": f"{query} is:public",
            "sort": sort,
            "order": order,
            "per_page": per_page
        }
        print(f"DEBUG: Searching GitHub with query: '{params['q']}'")
        response = requests.get(url, headers=self.headers, params=params)
        
        if response.status_code == 200:
            items = response.json().get("items", [])
            print(f"DEBUG: Found {len(items)} repositories")
            return items
        elif response.status_code == 403:
            print(f"DEBUG: ERROR (403): Rate limit exceeded or invalid token. Check your GITHUB_TOKEN.")
            return []
        else:
            print(f"DEBUG: Error fetching repos (Status {response.status_code}): {response.text}")
            return []

    def get_repo_details(self, owner: str, repo: str):
        url = f"{self.base_url}/repos/{owner}/{repo}"
        response = requests.get(url, headers=self.headers)
        if response.status_code == 200:
            return response.json()
        return None

    def get_last_commit(self, owner: str, repo: str):
        url = f"{self.base_url}/repos/{owner}/{repo}/commits"
        params = {"per_page": 1}
        response = requests.get(url, headers=self.headers, params=params)
        if response.status_code == 200:
            commits = response.json()
            if commits:
                return commits[0].get("commit", {}).get("author", {}).get("date")
        return None
