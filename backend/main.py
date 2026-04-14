"""
main.py — Job Listing Lie Detector API
FastAPI backend with /analyze, /history, /flags, and /health endpoints.
All 5 analysers run concurrently via asyncio for speed.
"""

from __future__ import annotations

import asyncio
import json
import time
import uuid
from datetime import datetime
from functools import lru_cache
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from analyzers.vague import analyze_vague_language
from analyzers.salary import analyze_salary_transparency
from analyzers.sentiment import analyze_sentiment
from analyzers.title import analyze_title_mismatch
from analyzers.redflag import analyze_red_flags
from scorer import compute_final_score

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Job Listing Lie Detector",
    description="NLP-powered API that scores the honesty of job postings.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

HISTORY_FILE = Path("history.json")

# ---------------------------------------------------------------------------
# In-memory history store (persisted to JSON for simplicity)
# ---------------------------------------------------------------------------

def _load_history() -> list[dict]:
    if HISTORY_FILE.exists():
        try:
            return json.loads(HISTORY_FILE.read_text())
        except Exception:
            return []
    return []


def _save_history(history: list[dict]) -> None:
    HISTORY_FILE.write_text(json.dumps(history, indent=2))


_history: list[dict] = _load_history()

# ---------------------------------------------------------------------------
# Pydantic models
# ---------------------------------------------------------------------------

class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=50, max_length=20_000,
                      description="Raw job listing text to analyse")
    title_hint: str | None = Field(None, description="Optional job title override")


class FlagOut(BaseModel):
    phrase: str
    reason: str
    start: int
    end: int
    category: str
    severity: str | None = None


class BreakdownItem(BaseModel):
    label: str
    score: int
    weight: float
    contribution: int
    summary: str


class AnalyzeResponse(BaseModel):
    id: str
    honesty_score: int
    verdict: str
    verdict_description: str
    breakdown: list[BreakdownItem]
    flags: list[FlagOut]
    flag_counts: dict[str, int]
    detected_title: str | None
    responsibility_count: int
    bert_model_used: bool
    elapsed_ms: int
    analyzed_at: str


class HistoryItem(BaseModel):
    id: str
    honesty_score: int
    verdict: str
    text_preview: str
    detected_title: str | None
    analyzed_at: str


# ---------------------------------------------------------------------------
# Concurrency helper
# ---------------------------------------------------------------------------

async def _run_analysers(text: str) -> list[dict]:
    """Run all 5 analysers concurrently in a thread pool."""
    loop = asyncio.get_running_loop()

    tasks = [
        loop.run_in_executor(None, analyze_vague_language, text),
        loop.run_in_executor(None, analyze_salary_transparency, text),
        loop.run_in_executor(None, analyze_sentiment, text),
        loop.run_in_executor(None, analyze_title_mismatch, text),
        loop.run_in_executor(None, analyze_red_flags, text),
    ]

    return list(await asyncio.gather(*tasks))


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/health")
def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze(request: AnalyzeRequest):
    """
    Main endpoint. Accepts raw job listing text and returns a full
    honesty score with per-analyser breakdown and flagged phrases.
    """
    t0 = time.perf_counter()

    # Run all analysers concurrently
    results = await _run_analysers(request.text)

    # Compute weighted final score
    final = compute_final_score(results)

    # Extract metadata from title analyser (index 3)
    title_result = results[3]
    detected_title = (
        request.title_hint or title_result.get("detected_title")
    )

    # Check whether BERT model was used in sentiment analyser (index 2)
    bert_used = results[2].get("model_used", False)

    elapsed_ms = int((time.perf_counter() - t0) * 1000)
    analysis_id = str(uuid.uuid4())
    analyzed_at = datetime.utcnow().isoformat() + "Z"

    response = {
        "id": analysis_id,
        "honesty_score": final["honesty_score"],
        "verdict": final["verdict"],
        "verdict_description": final["verdict_description"],
        "breakdown": final["breakdown"],
        "flags": final["flags"],
        "flag_counts": final["flag_counts"],
        "detected_title": detected_title,
        "responsibility_count": title_result.get("responsibility_count", 0),
        "bert_model_used": bert_used,
        "elapsed_ms": elapsed_ms,
        "analyzed_at": analyzed_at,
    }

    # Persist to history
    _history.insert(0, {
        "id": analysis_id,
        "honesty_score": final["honesty_score"],
        "verdict": final["verdict"],
        "text_preview": request.text[:120].replace("\n", " "),
        "detected_title": detected_title,
        "analyzed_at": analyzed_at,
    })
    _save_history(_history[:100])   # Keep last 100

    return response


@app.get("/history", response_model=list[HistoryItem])
def history(limit: int = 20):
    """Return the most recent analyses (newest first)."""
    return _history[:limit]


@app.get("/history/{analysis_id}")
def history_detail(analysis_id: str):
    """Fetch a single historical analysis by ID."""
    for item in _history:
        if item["id"] == analysis_id:
            return item
    raise HTTPException(status_code=404, detail="Analysis not found")


@app.delete("/history")
def clear_history():
    """Clear all stored history."""
    _history.clear()
    _save_history([])
    return {"message": "History cleared"}


@app.get("/flags/catalog")
def flags_catalog():
    """
    Returns the full catalog of known red flag and vague language patterns
    with their reasons — useful for the frontend tooltip reference.
    """
    from analyzers.vague import VAGUE_PATTERNS
    from analyzers.redflag import RED_FLAGS, SEVERITY_LABELS

    return {
        "vague_patterns": [
            {"pattern": p, "reason": r} for p, r in VAGUE_PATTERNS
        ],
        "red_flags": [
            {"pattern": p, "reason": r, "severity": SEVERITY_LABELS[s]}
            for p, r, s in RED_FLAGS
        ],
    }


@app.get("/demo/examples")
def demo_examples():
    """
    Returns 3 pre-loaded demo job listings for interview demos.
    Call /analyze with the text field from any of these.
    """
    return [
        {
            "label": "Trustworthy listing",
            "description": "Clear salary, specific role, realistic requirements",
            "text": (
                "Senior Backend Engineer\n\n"
                "Salary: $130,000 – $155,000 per year\n\n"
                "About the role:\n"
                "We are looking for a Senior Backend Engineer to join our payments team. "
                "You will own the reliability and scalability of our payment processing service, "
                "which handles 50,000 transactions per day.\n\n"
                "Responsibilities:\n"
                "- Design and implement new payment gateway integrations\n"
                "- Improve observability and alerting for the payments pipeline\n"
                "- Participate in on-call rotation (approx 1 week per quarter)\n"
                "- Mentor 1-2 junior engineers on the team\n"
                "- Write and review RFCs for significant architectural decisions\n\n"
                "Requirements:\n"
                "- 5+ years of backend engineering experience\n"
                "- Proficiency in Python or Go\n"
                "- Experience with distributed systems and message queues\n"
                "- Familiarity with PCI-DSS compliance is a plus\n\n"
                "Benefits:\n"
                "- 25 days annual leave plus bank holidays\n"
                "- £2,000 annual learning budget\n"
                "- Parental leave (20 weeks fully paid)\n"
                "- Mental health support via Spill\n"
                "- Remote-friendly — 2 days in-office per month"
            ),
        },
        {
            "label": "Suspicious listing",
            "description": "Vague salary, some red flags, mixed signals",
            "text": (
                "Full Stack Rockstar Developer\n\n"
                "Compensation: competitive salary commensurate with experience\n\n"
                "We are a fast-paced startup looking for a rockstar full-stack developer "
                "to join our family. We work hard and play hard, and we're looking for "
                "a self-starter who can hit the ground running.\n\n"
                "You'll be a good culture fit if you:\n"
                "- Thrive in ambiguity\n"
                "- Have no ego\n"
                "- Are passionate about technology\n"
                "- Are available for occasional evenings and weekends as required\n\n"
                "Requirements:\n"
                "- Expert in React, Node.js, Python, AWS, Docker, and Kubernetes\n"
                "- 5+ years experience\n"
                "- BS or MS degree required\n\n"
                "We offer unlimited PTO and a fun office environment."
            ),
        },
        {
            "label": "Deceptive listing",
            "description": "No salary, extreme red flags, unrealistic expectations",
            "text": (
                "Junior Growth Hacker / Developer / Designer / Marketer\n\n"
                "Exciting opportunity to join a revolutionary startup changing the world!\n\n"
                "This is a rare opportunity to get in on the ground floor. Apply now — "
                "this position will be filled immediately. Don't miss out!\n\n"
                "You'll wear many hats and thrive in chaos. We're like a family here — "
                "no politics, no ego. We need someone available 24/7 who can move fast "
                "and doesn't watch the clock. There's no such thing as a 9-to-5 here!\n\n"
                "Responsibilities (just to start!):\n"
                "- Lead the engineering team and architect the full platform\n"
                "- Define company strategy and set the product roadmap\n"
                "- Build and scale the entire marketing function\n"
                "- Manage vendor relationships and P&L responsibility\n"
                "- Design all UI/UX and implement it in code\n"
                "- Represent the company to the board of directors\n"
                "- Handle sales calls and close enterprise deals\n"
                "- Run all social media and content marketing\n"
                "- Do DevOps, data engineering, and ML modelling\n"
                "- Other duties as assigned\n\n"
                "Compensation: equity instead of salary, will grow with the company.\n"
                "Immediate start required. Native English speaker only."
            ),
        },
    ]
