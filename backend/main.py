from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from github_client import get_pr_diff, post_review_comment
from agent import analyze_pr
from database import save_review, get_all_reviews, init_db

app = FastAPI(title="PR Review Agent")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup():
    init_db()

class ReviewRequest(BaseModel):
    pr_url: str

@app.post("/review")
def review_pr(request: ReviewRequest):
    try:
        # Step 1 - fetch the PR from GitHub
        pr_data = get_pr_diff(request.pr_url)

        # Step 2 - run the AI agent
        review = analyze_pr(pr_data)

        # Step 3 - post the review comment back to GitHub
        post_review_comment(pr_data["repo"], pr_data["pr_number"], review)

        # Step 4 - save to database
        save_review(request.pr_url, pr_data["title"], review)

        return {"success": True, "review": review, "pr_title": pr_data["title"]}

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/reviews")
def get_reviews():
    return get_all_reviews()

@app.get("/health")
def health():
    return {"status": "ok"}