# PR Review Agent 🤖

An agentic AI system that autonomously reviews GitHub Pull Requests. Paste a PR URL and the agent fetches the code diff, performs multi-step reasoning across the changes, and posts a structured review comment directly back to the pull request.

## Demo
<img width="821" height="627" alt="Screenshot 2026-04-10 at 12 28 28 PM" src="https://github.com/user-attachments/assets/9e1ce772-974d-46ab-84c5-1fcd3f4223b3" />


![PR Review Agent UI](https://i.imgur.com/placeholder.png)

## How It Works

```
User submits a GitHub PR URL
        ↓
Agent fetches the PR diff via GitHub API
        ↓
Step 1: Understand what the PR does
        ↓
Step 2: Identify bugs, security issues, and improvements
        ↓
Step 3: Synthesize into a structured review
        ↓
Review is posted as a comment on the GitHub PR
        ↓
Result saved to PostgreSQL + displayed in the UI
```

The multi-step reasoning pipeline is what makes this *agentic* — rather than a single prompt, the agent breaks down code review into discrete reasoning steps, each building on the last, before producing a final structured output.

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python, FastAPI |
| AI Agent | Groq API (Llama 3.3 70B), multi-step prompting |
| GitHub Integration | PyGitHub, GitHub REST API |
| Database | PostgreSQL, SQLAlchemy |
| Frontend | React, Vite |
| Auth | JWT, GitHub Personal Access Token |

## Features

- **Agentic multi-step reasoning** — 3-stage analysis pipeline for deeper, more accurate reviews
- **Live GitHub integration** — automatically posts review comments directly to PRs
- **Review history** — all past reviews saved to PostgreSQL and displayed in the sidebar
- **Any public repo** — works on any GitHub pull request URL
- **Fast** — powered by Groq's inference API for sub-10 second reviews

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL
- Groq API key (free at [console.groq.com](https://console.groq.com))
- GitHub Personal Access Token (with `repo` scope)

### Installation

**1. Clone the repo**
```bash
git clone https://github.com/lasiakoppaka/PR_Review_Agent.git
cd PR_Review_Agent
```

**2. Set up the backend**
```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

**3. Configure environment variables**
```bash
cp .env.example .env
```

Fill in your `.env`:
```
GROQ_API_KEY=your_groq_key_here
GITHUB_TOKEN=your_github_token_here
DATABASE_URL=postgresql://localhost/prreviewer
```

**4. Set up the database**
```bash
createdb prreviewer
```

**5. Start the backend**
```bash
uvicorn main:app --reload
```

**6. Set up and start the frontend**
```bash
cd ../frontend
npm install
npm run dev
```

**7. Open the app**

Visit `http://localhost:5173` and paste any GitHub PR URL to get started.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/review` | Submit a PR URL for AI review |
| `GET` | `/reviews` | Fetch all past reviews |
| `GET` | `/health` | Health check |

## Project Structure

```
PR_Review_Agent/
├── backend/
│   ├── main.py           # FastAPI app and endpoints
│   ├── agent.py          # Multi-step AI agent logic
│   ├── github_client.py  # GitHub API integration
│   ├── database.py       # PostgreSQL models and queries
│   └── requirements.txt
├── frontend/
│   └── src/
│       └── App.jsx       # React UI
└── README.md
```

## What the Agent Reviews

- 🐛 **Bugs** — logic errors, edge cases, null handling
- 🔒 **Security** — exposed secrets, injection risks, auth issues
- ⚡ **Performance** — inefficient loops, unnecessary queries
- 📖 **Readability** — naming, missing docs, code organization
- ✅ **Final verdict** — Approve or Request Changes

## Author

**Lasia Koppaka** — [GitHub](https://github.com/lasiakoppaka) · [LinkedIn](https://linkedin.com/in/lasiakoppaka)
