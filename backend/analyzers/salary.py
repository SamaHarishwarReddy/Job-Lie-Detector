"""
Analyser 2: Salary Transparency Scorer
Highest-weighted signal (30%). Detects whether a real salary range is given
and how specific the compensation information is.
"""

import re


SALARY_RANGE_PATTERNS = [
    # $80,000 - $100,000 / $80k - $100k / $80K-$100K
    r"\$[\d,]+[kK]?\s*[-–—to]+\s*\$[\d,]+[kK]?",
    # £45,000–£55,000 / €50k-€70k
    r"[£€][\d,]+[kK]?\s*[-–—to]+\s*[£€][\d,]+[kK]?",
    # USD 80,000 – 100,000
    r"\b(USD|GBP|EUR|AUD|CAD)\s*[\d,]+[kK]?\s*[-–—to]+\s*[\d,]+[kK]?",
    # 80,000 to 100,000 USD
    r"[\d,]+[kK]?\s*[-–—to]+\s*[\d,]+[kK]?\s*(USD|GBP|EUR|AUD|CAD|dollars?|pounds?|euros?)",
    # hourly: $25/hr – $35/hr
    r"\$[\d.]+\s*/\s*h(ou)?r?\s*[-–—to]+\s*\$[\d.]+",
]

SINGLE_SALARY_PATTERNS = [
    # up to $90,000 / from £40,000
    r"(up\s+to|from|starting\s+at|base\s+of|minimum\s+of)\s+[£$€][\d,]+[kK]?",
    r"[£$€][\d,]+[kK]?\s*(per\s+year|per\s+annum|p\.?a\.?|annually|\/yr?)",
    r"[\d,]+[kK]?\s*(per\s+year|per\s+annum|p\.?a\.?|annually|\/yr?)\s*(USD|GBP|EUR)?",
]

VAGUE_COMP_PATTERNS = [
    r"\bcompetitive\s+(salary|compensation|pay|package)\b",
    r"\bmarket[\s-]rate\b",
    r"\bcommensurate\s+with\s+experience\b",
    r"\bcompensation\s+based\s+on\s+experience\b",
    r"\bcompetitive\s+benefits\b",
    r"\bgenerous\s+(compensation|package|salary)\b",
    r"\btbd\b",
    r"\bto\s+be\s+discussed\b",
    r"\bnegotiable\b",
]


def analyze_salary_transparency(text: str) -> dict:
    flags = []

    # Check for specific salary range (best case)
    for pattern in SALARY_RANGE_PATTERNS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            flags.append({
                "phrase": m.group(0),
                "reason": "Specific salary range provided — transparent",
                "start": m.start(),
                "end": m.end(),
                "category": "salary_good",
            })

    if flags:
        score = 100
        summary = "Specific salary range found — high transparency"
        return {"score": score, "label": "Salary transparency", "weight": 0.30,
                "flags": flags, "summary": summary}

    # Check for single salary figure (partial transparency)
    for pattern in SINGLE_SALARY_PATTERNS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            flags.append({
                "phrase": m.group(0),
                "reason": "Single salary figure given — partial transparency",
                "start": m.start(),
                "end": m.end(),
                "category": "salary_partial",
            })

    if flags:
        score = 60
        summary = "Single salary figure found — partial transparency"
        return {"score": score, "label": "Salary transparency", "weight": 0.30,
                "flags": flags, "summary": summary}

    # Check for vague comp language
    vague_hits = []
    for pattern in VAGUE_COMP_PATTERNS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            vague_hits.append({
                "phrase": m.group(0),
                "reason": "Vague compensation language — no real number given",
                "start": m.start(),
                "end": m.end(),
                "category": "salary_vague",
            })

    if vague_hits:
        score = 20
        summary = "Vague compensation language only — no salary figures"
        return {"score": score, "label": "Salary transparency", "weight": 0.30,
                "flags": vague_hits, "summary": summary}

    # No salary information at all
    score = 0
    summary = "No compensation information found — completely opaque"
    return {
        "score": score,
        "label": "Salary transparency",
        "weight": 0.30,
        "flags": [{
            "phrase": "",
            "reason": "No salary or compensation information found anywhere in the listing",
            "start": 0,
            "end": 0,
            "category": "salary_missing",
        }],
        "summary": summary,
    }
