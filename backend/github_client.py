from github import Github
from dotenv import load_dotenv
import os
import re

load_dotenv()

client = Github(os.getenv("GITHUB_TOKEN"))

def parse_pr_url(pr_url: str) -> tuple[str, int]:
    """Extract owner/repo and PR number from a GitHub PR URL."""
    pattern = r"github\.com/([^/]+/[^/]+)/pull/(\d+)"
    match = re.search(pattern, pr_url)
    if not match:
        raise ValueError("Invalid GitHub PR URL")
    repo_name = match.group(1)
    pr_number = int(match.group(2))
    return repo_name, pr_number

def get_pr_diff(pr_url: str) -> dict:
    """Fetch PR metadata and file diffs from GitHub."""
    repo_name, pr_number = parse_pr_url(pr_url)
    repo = client.get_repo(repo_name)
    pr = repo.get_pull(pr_number)

    files = []
    for f in pr.get_files():
        files.append({
            "filename": f.filename,
            "status": f.status,        # added, modified, removed
            "additions": f.additions,
            "deletions": f.deletions,
            "patch": f.patch or ""     # the actual diff
        })

    return {
        "title": pr.title,
        "description": pr.body or "",
        "author": pr.user.login,
        "files": files,
        "repo": repo_name,
        "pr_number": pr_number
    }

def post_review_comment(repo_name: str, pr_number: int, review_body: str):
    """Post the AI review as a comment on the GitHub PR."""
    repo = client.get_repo(repo_name)
    pr = repo.get_pull(pr_number)
    pr.create_issue_comment(f"## 🤖 PR Review Agent\n\n{review_body}")