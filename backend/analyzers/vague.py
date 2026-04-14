"""
Analyser 1: Vague Language Detector
Scans for hollow buzzwords and non-committal phrases that obscure real expectations.
Score starts at 100 and drops 8pts per unique vague pattern found.
"""

import re
from dataclasses import dataclass

VAGUE_PATTERNS = [
    # Salary/comp vagueness
    (r"\bcompetitive\s+(salary|compensation|pay|package)\b", "Vague compensation — no real number given"),
    (r"\bmarket[\s-]rate\b", "Vague compensation — 'market rate' means nothing without a range"),
    (r"\bcommensurate\s+with\s+experience\b", "Classic deflection — no salary information provided"),
    # Culture buzzwords
    (r"\bfast[\s-]paced\s+environment\b", "'Fast-paced' often means poor planning and overwork"),
    (r"\bstart[\s-]?up\s+(culture|mentality|mindset)\b", "Vague culture signal — can mask chaos or overwork"),
    (r"\blike\s+a\s+family\b", "'Family' culture is a red flag for blurred work-life boundaries"),
    (r"\bwe\s+(work\s+hard\s+and\s+play\s+hard|hustle)\b", "Hustle culture signal"),
    (r"\bpassionate\s+(team|people|individual)\b", "Passion is expected — what are the actual conditions?"),
    (r"\bpositive\s+(attitude|energy|vibes)\b", "Vague personality demand — often used to screen out dissenters"),
    # Job title inflation
    (r"\b(rockstar|ninja|wizard|guru|evangelist|hacker)\b", "Inflated job title language — often signals unclear role definition"),
    (r"\bunicorn\b", "Unrealistic candidate expectations"),
    (r"\bsuperstar\b", "Inflated expectations with no concrete definition"),
    # Vague growth/opportunity
    (r"\bunlimited\s+(growth|potential|opportunity)\b", "'Unlimited' is unverifiable — what does this actually mean?"),
    (r"\bopportunity\s+to\s+(grow|learn|make\s+an\s+impact)\b", "Growth language without specific development programmes"),
    (r"\bexciting\s+(opportunity|role|challenge)\b", "'Exciting' is filler — what makes it exciting specifically?"),
    (r"\bmake\s+a\s+(real\s+)?difference\b", "Impact language without measurable context"),
    (r"\bchange\s+the\s+world\b", "Grandiose mission language — what does this role actually do?"),
    # Workload obfuscation
    (r"\bwear\s+many\s+hats\b", "Often means understaffed and expecting one person to do multiple jobs"),
    (r"\bself[\s-]starter\b", "Often means little to no onboarding or management support"),
    (r"\bwork\s+independently\b", "Can mean isolated with no mentorship or team support"),
    (r"\bflexible\s+hours\b", "Often means expected to work beyond standard hours"),
    (r"\bgo[\s-]getter\b", "Vague personality demand"),
    (r"\bproactive\b", "Overused — what specific initiative is actually expected?"),
    (r"\bthrive\s+in\s+(ambiguity|chaos|uncertainty)\b", "Signals poor processes or unstable leadership"),
    # PTO/benefits vagueness
    (r"\bunlimited\s+(pto|vacation|time\s+off|holidays)\b", "Unlimited PTO often results in less time taken — seek concrete numbers"),
    (r"\bgenerous\s+(benefits|pto|vacation)\b", "'Generous' is subjective — where are the specifics?"),
    (r"\bcompetitive\s+benefits\b", "No detail on what benefits are actually offered"),
    # Responsibility vagueness
    (r"\bother\s+duties\s+as\s+assigned\b", "Catch-all that can mean anything — signals scope creep risk"),
    (r"\bassist\s+with\s+various\b", "Vague — what specifically?"),
    (r"\bsupport\s+the\s+team\b", "Undefined support role"),
    # Requirements overload signals
    (r"\b\d+\+\s+years?\s+of\s+experience\b", "Experience requirement — check if it matches seniority level offered"),
    (r"\bnice\s+to\s+have\b", "Requirements padding — often used to discourage qualified candidates"),
]

DEDUCTION_PER_PATTERN = 8
MIN_SCORE = 5


@dataclass
class VagueMatch:
    phrase: str
    reason: str
    start: int
    end: int


def analyze_vague_language(text: str) -> dict:
    matches: list[VagueMatch] = []
    seen_patterns = set()

    for pattern, reason in VAGUE_PATTERNS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            key = pattern
            if key not in seen_patterns:
                seen_patterns.add(key)
            matches.append(VagueMatch(
                phrase=m.group(0),
                reason=reason,
                start=m.start(),
                end=m.end(),
            ))

    unique_pattern_hits = len(seen_patterns)
    score = max(MIN_SCORE, 100 - unique_pattern_hits * DEDUCTION_PER_PATTERN)

    return {
        "score": score,
        "label": "Vague language",
        "weight": 0.25,
        "flags": [
            {"phrase": m.phrase, "reason": m.reason, "start": m.start, "end": m.end, "category": "vague"}
            for m in matches
        ],
        "summary": f"{unique_pattern_hits} vague pattern(s) detected" if unique_pattern_hits else "No vague language detected",
    }
