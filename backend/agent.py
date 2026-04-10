from groq import Groq
from dotenv import load_dotenv
import os

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))
MODEL = "llama-3.3-70b-versatile"

def format_diff_for_prompt(pr_data: dict) -> str:
    """Convert PR data into a readable string for the LLM."""
    lines = [
        f"PR Title: {pr_data['title']}",
        f"Author: {pr_data['author']}",
        f"Description: {pr_data['description'] or 'No description provided'}",
        "\n--- Changed Files ---"
    ]
    for f in pr_data["files"]:
        lines.append(f"\nFile: {f['filename']} ({f['status']})")
        lines.append(f"+{f['additions']} additions, -{f['deletions']} deletions")
        if f["patch"]:
            lines.append(f"Diff:\n{f['patch'][:3000]}")  # cap size to avoid token overload
    return "\n".join(lines)

def analyze_pr(pr_data: dict) -> str:
    """
    Multi-step agent that analyzes a PR diff and returns a structured review.
    Step 1: Understand what the PR does
    Step 2: Identify issues
    Step 3: Summarize into actionable feedback
    """
    diff_text = format_diff_for_prompt(pr_data)

    # Step 1 - Understand the change
    step1 = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are a senior software engineer doing a code review."},
            {"role": "user", "content": f"Read this pull request and explain in 2-3 sentences what it does:\n\n{diff_text}"}
        ]
    )
    summary = step1.choices[0].message.content

    # Step 2 - Identify issues
    step2 = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are a senior software engineer doing a code review. Be specific and constructive."},
            {"role": "user", "content": f"Given this PR:\n\n{diff_text}\n\nIdentify any bugs, security issues, performance problems, or improvements. Be specific about which file and line."}
        ]
    )
    issues = step2.choices[0].message.content

    # Step 3 - Final structured review
    step3 = client.chat.completions.create(
        model=MODEL,
        messages=[
            {"role": "system", "content": "You are a senior software engineer. Format your review clearly using markdown."},
            {"role": "user", "content": f"""
Write a final structured code review using this information:

Summary of changes: {summary}

Issues found: {issues}

Format the review with these sections:
## Summary
## Issues & Suggestions
## Verdict (Approve / Request Changes)
"""}
        ]
    )

    return step3.choices[0].message.content