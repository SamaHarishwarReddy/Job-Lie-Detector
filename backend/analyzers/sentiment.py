"""
Analyser 3: BERT Sentiment Analyser
Uses zero-shot classification (facebook/bart-large-mnli) to detect
manipulative or dishonest framing at a holistic text level.
Falls back to a keyword heuristic if the model isn't loaded (for dev speed).
"""

import re
from functools import lru_cache

HONEST_LABEL = "specific, transparent, and honest job description"
MISLEADING_LABEL = "vague, manipulative, or misleading job description"
CANDIDATE_LABELS = [HONEST_LABEL, MISLEADING_LABEL]

MANIPULATION_PHRASES = [
    (r"\bthis\s+is\s+a\s+rare\s+opportunity\b", "Artificial scarcity language"),
    (r"\bdon['']t\s+miss\s+(out|this)\b", "Pressure tactic"),
    (r"\bmust\s+be\s+(passionate|driven|dedicated|committed)\b", "Emotional labour demand without context"),
    (r"\bwe['']re\s+(a\s+team|like\s+family|all\s+in\s+this\s+together)\b", "Collectivist framing that can mask exploitation"),
    (r"\bjoin\s+(our|the)\s+(revolution|mission|movement|journey)\b", "Mission inflation — check if role matches the claim"),
    (r"\byou['']ll\s+(love|enjoy|thrive)\b", "Presumptuous framing — tells you how to feel"),
    (r"\bno\s+ego\b", "Often means no disagreement tolerated"),
    (r"\bwork\s+hard,\s*play\s+hard\b", "Hustle culture signal"),
    (r"\bexceptional\s+candidates?\s+only\b", "Elitist screening language"),
    (r"\bmust\s+be\s+available\s+24\s*/\s*7\b", "Unreasonable availability expectation"),
    (r"\bweekends?\s+(required|expected|needed)\b", "Weekend work expected — stated or implied"),
    (r"\boverlap\s+with\s+multiple\s+time\s+zones\b", "Hidden long-hours expectation"),
]

POSITIVE_SIGNALS = [
    (r"\b\d+\s+days?\s+(annual\s+)?(leave|pto|vacation|holiday)\b", "Concrete PTO policy stated"),
    (r"\bwork[\s-]life\s+balance\b", "Work-life balance mentioned"),
    (r"\bremote[\s-]friendly\b", "Remote work option stated"),
    (r"\bparental\s+leave\b", "Parental leave mentioned"),
    (r"\blearning\s+(budget|allowance|stipend)\b", "Concrete learning/development budget"),
    (r"\b(mental\s+health|wellness)\s+(support|days?|benefit)\b", "Mental health support mentioned"),
    (r"\btransparent\b", "Transparency explicitly claimed"),
    (r"\bequal\s+(opportunity|pay)\b", "Equal opportunity/pay stated"),
]


@lru_cache(maxsize=1)
def _load_classifier():
    """Load model once and cache it. Returns None if unavailable."""
    try:
        from transformers import pipeline
        return pipeline(
            "zero-shot-classification",
            model="facebook/bart-large-mnli",
            device=-1,  # CPU; set to 0 for GPU
        )
    except Exception:
        return None


def analyze_sentiment(text: str) -> dict:
    flags = []
    positive_flags = []

    # Collect manipulation signals
    for pattern, reason in MANIPULATION_PHRASES:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            flags.append({
                "phrase": m.group(0),
                "reason": reason,
                "start": m.start(),
                "end": m.end(),
                "category": "manipulation",
            })

    # Collect positive transparency signals
    for pattern, reason in POSITIVE_SIGNALS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            positive_flags.append({
                "phrase": m.group(0),
                "reason": reason,
                "start": m.start(),
                "end": m.end(),
                "category": "positive_signal",
            })

    # Try BERT zero-shot classification
    classifier = _load_classifier()
    model_used = False
    bert_score = None

    if classifier is not None:
        try:
            # Truncate to ~512 tokens worth of chars to stay within model limits
            truncated = text[:1800]
            result = classifier(truncated, CANDIDATE_LABELS)
            honest_prob = result["scores"][result["labels"].index(HONEST_LABEL)]
            bert_score = int(honest_prob * 100)
            model_used = True
        except Exception:
            pass

    # Heuristic fallback if model not available
    if bert_score is None:
        manipulation_hits = len(flags)
        positive_hits = len(positive_flags)
        base = 65
        bert_score = max(10, min(100, base - manipulation_hits * 10 + positive_hits * 8))

    # Blend rule-based signals into the BERT score
    manipulation_penalty = len(set(f["phrase"].lower() for f in flags)) * 3
    positive_boost = len(positive_flags) * 2
    final_score = max(5, min(100, bert_score - manipulation_penalty + positive_boost))

    return {
        "score": final_score,
        "label": "Tone & sentiment",
        "weight": 0.20,
        "flags": flags + positive_flags,
        "summary": (
            f"BERT model score: {bert_score}/100"
            if model_used
            else f"Heuristic score: {bert_score}/100 (BERT model not loaded)"
        ),
        "model_used": model_used,
    }
