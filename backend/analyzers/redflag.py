"""
Analyser 5: Red Flag Keyword Scanner
Scans for toxic workplace culture signals, unrealistic requirements,
and deceptive framing patterns. Supporting signal (10% weight).
"""

import re
from dataclasses import dataclass

RED_FLAGS: list[tuple[str, str, int]] = [
    # (regex_pattern, human_reason, severity: 1=minor, 2=moderate, 3=serious)

    # Overwork signals
    (r"\b(evenings?|nights?|weekends?)\s+(required|expected|sometimes\s+required|may\s+be\s+required)\b",
     "Overwork expectation — evenings/weekends mentioned", 2),
    (r"\bavailable\s+24\s*/\s*7\b", "Unreasonable 24/7 availability expectation", 3),
    (r"\bcrunch\s+(time|mode|period)\b", "Crunch culture openly acknowledged", 2),
    (r"\bhigh[\s-]pressure\s+environment\b", "High-pressure culture signal", 2),
    (r"\bdeadline[\s-]driven\b", "Deadline-centric culture — potential burnout risk", 1),
    (r"\bno\s+such\s+thing\s+as\s+a\s+9[\s-]to[\s-]5\b", "Explicitly implies work beyond standard hours", 3),
    (r"\bwork[\s-]hard,?\s*play[\s-]hard\b", "Classic overwork culture signal", 2),

    # Unrealistic requirements
    (r"\b(\d+)\+?\s+years?\s+of\s+experience\s+(in|with)\s+\w+", "Experience requirement — verify it matches the seniority offered", 1),
    (r"\bexpert\s+in\s+[\w\s,]+and\s+[\w\s]+\b", "Multiple expert-level requirements — may be unrealistic", 2),
    (r"\bmaster['']?s?\s+(degree\s+)?(required|preferred|or\s+equivalent)\b", "Graduate degree required — verify this is genuinely needed", 1),
    (r"\bmust\s+have\s+(\d+\+?\s+years?\s+)?experience\s+in\s+[\w\s,]+,\s*[\w\s,]+,\s*and\s+[\w\s]+",
     "Very long list of 'must have' requirements", 2),

    # Culture red flags
    (r"\bno\s+ego(s)?\b", "Often means no constructive dissent is welcome", 2),
    (r"\bwe[''']re\s+like\s+a\s+family\b", "Family framing can mask lack of professional boundaries", 2),
    (r"\bjoin\s+our\s+family\b", "Family framing can mask lack of professional boundaries", 2),
    (r"\bbleed\s+(the\s+)?company\s+(colors?|colours?)\b", "Extreme loyalty language", 2),
    (r"\bno\s+politics\b", "Often means criticism of leadership is not tolerated", 2),
    (r"\bteam[\s-]player\b", "Overused — sometimes used to screen out people with opinions", 1),
    (r"\bgood\s+culture\s+fit\b", "Culture fit can be a vector for bias and homogeneity", 2),
    (r"\bfun\s+(office|workplace|environment|culture)\b", "Foosball-table signalling — check for substance behind it", 1),

    # Equity/comp red flags
    (r"\bequity\s+(instead\s+of|in\s+lieu\s+of|over)\s+(salary|cash|compensation)\b",
     "Equity replacing salary — high risk for candidate", 3),
    (r"\bbelow\s+(market|industry)\s+(rate|salary)\b", "Below-market pay openly stated", 3),
    (r"\bstartup\s+salary\b", "Startup salary often means below market", 2),
    (r"\bcompensation\s+will\s+grow\s+with\s+(the\s+)?(company|role|team)\b",
     "Deferred compensation promise — speculative", 2),

    # Vague accountability
    (r"\breport\s+to\s+multiple\s+(stakeholders?|managers?|teams?)\b",
     "Reporting to multiple people can mean unclear accountability", 2),
    (r"\bdotted[\s-]line\s+reporting\b", "Matrix reporting — complex accountability structure", 1),
    (r"\bwear\s+multiple\s+hats\b", "Multiple-role expectation — verify scope", 2),

    # Urgency/pressure hiring
    (r"\bimmediate(ly)?\s+(start|hire|joining|availability)\b", "Immediate start — little time for due diligence", 1),
    (r"\burgent(ly)?\s+(hiring|needed|required|seeking)\b", "Urgency framing can pressure candidates", 1),
    (r"\bapply\s+(now|today|immediately|asap)\b", "Urgency in call to action", 1),
    (r"\bposition\s+(will|may)\s+be\s+filled\s+(quickly|soon|fast)\b", "Artificial scarcity signal", 1),

    # Vetting discrimination signals
    (r"\brecent\s+grad(uate)?s?\s+(preferred|only|encouraged)\b", "Age-adjacent filtering", 2),
    (r"\b(young|energetic|dynamic)\s+(team|professional|individual)\b", "Age-adjacent language", 2),
    (r"\bnative\s+(english|speaker)\b", "Language requirement that may exclude qualified non-native speakers", 2),
]

SEVERITY_LABELS = {1: "minor", 2: "moderate", 3: "serious"}
SEVERITY_DEDUCTIONS = {1: 4, 2: 9, 3: 16}


def analyze_red_flags(text: str) -> dict:
    flags = []
    total_deduction = 0
    seen = set()

    for pattern, reason, severity in RED_FLAGS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            dedup_key = pattern
            if dedup_key not in seen:
                seen.add(dedup_key)
                total_deduction += SEVERITY_DEDUCTIONS[severity]

            flags.append({
                "phrase": m.group(0),
                "reason": reason,
                "start": m.start(),
                "end": m.end(),
                "category": "red_flag",
                "severity": SEVERITY_LABELS[severity],
            })

    score = max(5, 100 - total_deduction)

    serious = sum(1 for f in flags if f["severity"] == "serious")
    moderate = sum(1 for f in flags if f["severity"] == "moderate")
    minor = sum(1 for f in flags if f["severity"] == "minor")

    return {
        "score": score,
        "label": "Red flag keywords",
        "weight": 0.10,
        "flags": flags,
        "summary": (
            f"{serious} serious, {moderate} moderate, {minor} minor red flag(s)"
            if flags else "No red flags detected"
        ),
    }
