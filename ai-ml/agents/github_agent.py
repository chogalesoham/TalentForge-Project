import re
import requests
from typing import Dict, Optional
from datetime import datetime, timezone
import config


class GitHubAgent:
    def __init__(self):
        self.github_token = config.GITHUB_TOKEN
        self.headers = {}
        if self.github_token:
            self.headers = {'Authorization': f'token {self.github_token}'}

    def extract_username(self, url: str) -> Optional[str]:
        """Extract GitHub username from URL - FIXED VERSION"""
        # Remove the $ anchor to allow query params, trailing content
        pattern = r"github\.com/([A-Za-z0-9_-]+)"
        match = re.search(pattern, url)
        if match:
            print(f"✓ Extracted username: {match.group(1)}")
        else:
            print(f"✗ Could not extract username from: {url}")
        return match.group(1) if match else None

    def fetch_github_data(self, username: str) -> Dict:
        """Fetch user profile and repositories - WITH BETTER ERROR HANDLING"""
        try:
            user_url = f"https://api.github.com/users/{username}"
            repos_url = f"https://api.github.com/users/{username}/repos?per_page=100&sort=updated"

            print(f"Fetching user data from: {user_url}")
            user_response = requests.get(user_url, headers=self.headers, timeout=10)
            
            # Check for API errors
            if user_response.status_code == 404:
                raise Exception(f"GitHub user '{username}' not found")
            elif user_response.status_code == 403:
                raise Exception("GitHub API rate limit exceeded. Please add a GitHub token.")
            elif user_response.status_code != 200:
                raise Exception(f"GitHub API error: {user_response.status_code}")
            
            user = user_response.json()
            
            # Check if it's an error response
            if isinstance(user, dict) and 'message' in user:
                raise Exception(f"GitHub API: {user['message']}")
            
            print(f"✓ User found: {user.get('login')}, Public repos: {user.get('public_repos')}")

            # Fetch repositories
            print(f"Fetching repos from: {repos_url}")
            repos_response = requests.get(repos_url, headers=self.headers, timeout=10)
            
            if repos_response.status_code != 200:
                print(f"⚠ Could not fetch repos: {repos_response.status_code}")
                repos = []
            else:
                repos = repos_response.json()
                
                # Handle error response
                if isinstance(repos, dict) and 'message' in repos:
                    print(f"⚠ Repos API error: {repos['message']}")
                    repos = []
                else:
                    print(f"✓ Fetched {len(repos)} repositories")

            return {"user": user, "repos": repos}

        except requests.exceptions.RequestException as e:
            raise Exception(f"Network error: {str(e)}")
        except Exception as e:
            raise Exception(f"GitHub API error: {str(e)}")

    def compute_repo_relevance(self, repos, jd_keywords: list) -> float:
        """Score project relevance to job description"""
        if not repos:
            return 0.0
            
        relevance_count = 0
        for repo in repos:
            desc = (repo.get("description") or "").lower()
            name = (repo.get("name") or "").lower()
            
            # Check both description and repo name
            if any(kw.lower() in desc or kw.lower() in name for kw in jd_keywords):
                relevance_count += 1
        
        score = min(1.0, relevance_count / 5)
        print(f"Repo relevance: {relevance_count} relevant repos out of {len(repos)} = {score:.2f}")
        return score

    def compute_language_overlap(self, repos, required_skills: list) -> float:
        """Score language/tech stack overlap"""
        if not repos:
            return 0.0
            
        repo_langs = [str(repo.get("language", "")).lower() for repo in repos if repo.get("language")]
        unique_langs = set(repo_langs)
        
        overlap = sum(1 for skill in required_skills 
                     if any(skill.lower() in lang for lang in unique_langs))
        
        score = min(1.0, overlap / max(len(required_skills), 1))
        print(f"Language overlap: {overlap}/{len(required_skills)} skills matched = {score:.2f}")
        return score

    def compute_activity_score(self, repos) -> float:
        """Score recent commit activity"""
        if not repos:
            return 0.0
            
        active = 0
        now = datetime.now(timezone.utc)

        for repo in repos:
            updated = repo.get("updated_at")
            if not updated:
                continue

            try:
                updated_dt = datetime.fromisoformat(updated.replace("Z", "+00:00"))
                diff_days = (now - updated_dt).days

                if diff_days <= 60:
                    active += 1
            except:
                continue

        score = min(1.0, active / 5)
        print(f"Activity score: {active} repos updated in last 60 days = {score:.2f}")
        return score

    def compute_complexity_score(self, repos) -> float:
        """Score project complexity based on stars and descriptions"""
        if not repos:
            return 0.0
            
        score = 0
        for repo in repos:
            stars = repo.get("stargazers_count", 0)
            desc = (repo.get("description") or "").lower()
            forks = repo.get("forks_count", 0)

            if stars > 10:
                score += 0.2
            if forks > 5:
                score += 0.1
            if any(word in desc for word in ["api", "framework", "system", "platform", "production"]):
                score += 0.2

        final_score = min(1.0, score)
        print(f"Complexity score: {final_score:.2f}")
        return final_score

    def analyze(self, github_url: str, job_description: Dict, applicant_info: Dict) -> Dict:
        """Evaluate GitHub profile against job requirements"""
        
        print(f"\n{'='*60}")
        print(f"Analyzing GitHub profile: {github_url}")
        print(f"{'='*60}")
        
        username = self.extract_username(github_url)
        if not username:
            return {
                "agent": "github_agent",
                "applicant": applicant_info.get('name'),
                "error": "Invalid GitHub URL - could not extract username",
                "score": 0.0,
                "recommendation": "unable_to_verify"
            }

        try:
            data = self.fetch_github_data(username)
            user, repos = data["user"], data["repos"]

            # Ensure repos is a list
            if not isinstance(repos, list):
                repos = []

            # Extract keywords from JD
            jd_keywords = (job_description.get('required_skills', []) + 
                          job_description.get('preferred_skills', []))

            # Compute scores
            repo_relevance = self.compute_repo_relevance(repos, jd_keywords)
            language_overlap = self.compute_language_overlap(repos, job_description.get('required_skills', []))
            activity_score = self.compute_activity_score(repos)
            complexity_score = self.compute_complexity_score(repos)

            # Weighted final score
            final_score = round(
                (repo_relevance * 0.35) +
                (language_overlap * 0.25) +
                (activity_score * 0.20) +
                (complexity_score * 0.20),
                2
            ) * 10  # Scale to 0-10

            print(f"\nFinal Score: {final_score}/10")

            strengths = []
            weaknesses = []

            if repo_relevance > 0.5:
                strengths.append("Projects align well with job requirements")
            else:
                weaknesses.append("Limited project relevance to role")

            if language_overlap > 0.4:
                strengths.append("Strong tech stack match")
            else:
                weaknesses.append("Weak technology overlap with job requirements")

            if activity_score > 0.5:
                strengths.append("Active GitHub presence with recent contributions")
            else:
                weaknesses.append("Low recent activity on GitHub")

            if complexity_score > 0.5:
                strengths.append("Works on substantial projects")
            else:
                weaknesses.append("Projects appear basic or small-scale")

            return {
                "agent": "github_agent",
                "applicant": applicant_info.get('name'),
                "github_username": user.get("login"),
                "public_repos": user.get("public_repos"),
                "followers": user.get("followers"),
                "score": final_score,
                "strengths": strengths,
                "weaknesses": weaknesses,
                "repos_analyzed": len(repos),
                "detailed_scores": {
                    "repo_relevance": round(repo_relevance, 2),
                    "language_overlap": round(language_overlap, 2),
                    "activity_score": round(activity_score, 2),
                    "complexity_score": round(complexity_score, 2)
                },
                "recommendation": (
                    "strong" if final_score >= 7.5 else
                    "moderate" if final_score >= 5.0 else
                    "weak"
                )
            }

        except Exception as e:
            print(f"✗ Error: {str(e)}")
            return {
                "agent": "github_agent",
                "applicant": applicant_info.get('name'),
                "error": str(e),
                "score": 0.0,
                "strengths": [],
                "weaknesses": [f"GitHub analysis failed: {str(e)}"],
                "recommendation": "unable_to_verify"
            }