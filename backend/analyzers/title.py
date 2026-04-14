"""
Analyser 4: Title Mismatch Detector
Extracts the job title from the listing and checks whether the responsibilities
listed are appropriate for that seniority/role level. Catches bait-and-switch
postings and scope-creep disguised as a junior/mid role.
"""

import re

TITLE_PATTERNS = [
    r"(?:job\s+title|role|position|title)\s*[:\-–]\s*(.+)",
    r"^(?:we\s+are\s+(?:looking|hiring)\s+for\s+(?:a|an)\s+)?(.+?)(?:\s+to\s+join|\s+at\s+|\s*\n)",
    r"^(.{5,60})$",  # First non-empty short line
]

SENIORITY_LEVELS = {
    "intern": 0,
    "junior": 1,
    "associate": 1,
    "graduate": 1,
    "entry": 1,
    "mid": 2,
    "intermediate": 2,
    "senior": 3,
    "sr": 3,
    "lead": 4,
    "principal": 4,
    "staff": 4,
    "head": 5,
    "director": 5,
    "vp": 6,
    "chief": 6,
    "c-level": 6,
}

# Responsibilities that imply a seniority level ≥ threshold
SENIOR_RESPONSIBILITIES = [
    (r"\blead\s+(the\s+)?(team|engineering|development|design|product)\b", 3, "Leading a team implies senior level"),
    (r"\bmanage\s+(a\s+team|engineers?|developers?|direct\s+reports?)\b", 3, "People management implies senior level"),
    (r"\barchitect\s+(the\s+)?(system|solution|platform|infrastructure)\b", 4, "Architecting systems implies principal/lead level"),
    (r"\bdefine\s+(the\s+)?(strategy|roadmap|vision|OKRs?)\b", 4, "Defining strategy implies lead/director level"),
    (r"\bhire\s+(and\s+)?(train|mentor|build)\b", 4, "Hiring authority implies lead/director level"),
    (r"\bmanage\s+(vendor|budget|stakeholder)\b", 3, "Vendor/budget management implies senior level"),
    (r"\brepresent\s+(the\s+)?(company|team|engineering)\b", 4, "External representation implies senior level"),
    (r"\bown\s+(the\s+)?(entire|full|whole)\s+(product|platform|system)\b", 4, "Full ownership implies lead level"),
    (r"\bbuild\s+(and\s+)?scale\s+(the\s+)?(team|organisation|department)\b", 5, "Scaling a department implies director level"),
    (r"\bP&?L\s+responsibility\b", 5, "P&L responsibility implies VP/director level"),
    (r"\bboard\s+(of\s+directors?|reporting|presentations?)\b", 6, "Board-level work implies C-suite or director level"),
    (r"\bset\s+(the\s+)?(vision|direction|culture)\b", 5, "Setting vision implies director/VP level"),
]

# Responsibilities that need multi-domain expertise
MULTI_DOMAIN_RESPONSIBILITIES = [
    (r"\bfull[\s-]?stack\s+AND\b", "Requires full-stack plus something else"),
    (r"\bdevops\s+(and|&)\s+(data|ml|security)\b", "Requires multiple specialist skill areas"),
    (r"\bsales\s+(and|&)\s+(engineering|development)\b", "Requires sales AND technical skills — unusual combination"),
    (r"\bdesign\s+(and|&)\s+(develop|build|code)\b", "Requires both design and development"),
    (r"\bmarketing\s+(and|&)\s+(technical|engineering)\b", "Requires marketing AND engineering"),
]

RESPONSIBILITY_COUNT_PATTERN = re.compile(
    r"^[\s]*[-•*·▪▸►→]\s*.+", re.MULTILINE
)


def _extract_title(text: str) -> str | None:
    lines = text.strip().split("\n")
    for line in lines[:10]:
        line = line.strip()
        if 3 < len(line) < 80 and not line.endswith(":"):
            # Skip lines that look like section headers
            if not re.match(r"^(about|overview|we are|join us|description)", line, re.IGNORECASE):
                return line
    return None


def _get_seniority_from_title(title: str) -> int:
    title_lower = title.lower()
    level = 2  # default: mid-level
    for keyword, lvl in SENIORITY_LEVELS.items():
        if keyword in title_lower:
            level = lvl
            break
    return level


def analyze_title_mismatch(text: str) -> dict:
    flags = []
    title = _extract_title(text)
    title_seniority = _get_seniority_from_title(title or "")

    mismatch_count = 0

    # Check for responsibilities above seniority level
    for pattern, required_level, reason in SENIOR_RESPONSIBILITIES:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            if title_seniority < required_level:
                mismatch_count += 1
                flags.append({
                    "phrase": m.group(0),
                    "reason": f"{reason} — but title suggests level {title_seniority}/6",
                    "start": m.start(),
                    "end": m.end(),
                    "category": "title_mismatch",
                })

    # Check for unrealistic multi-domain requirements
    for pattern, reason in MULTI_DOMAIN_RESPONSIBILITIES:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            flags.append({
                "phrase": m.group(0),
                "reason": reason,
                "start": m.start(),
                "end": m.end(),
                "category": "scope_creep",
            })

    # Check bullet point count — too many responsibilities is a red flag
    bullet_matches = RESPONSIBILITY_COUNT_PATTERN.findall(text)
    bullet_count = len(bullet_matches)
    if bullet_count > 20:
        flags.append({
            "phrase": f"{bullet_count} bullet points found",
            "reason": f"{bullet_count} responsibilities listed — this is likely multiple roles combined into one",
            "start": 0,
            "end": 0,
            "category": "scope_creep",
        })
    elif bullet_count > 14:
        flags.append({
            "phrase": f"{bullet_count} bullet points found",
            "reason": f"{bullet_count} responsibilities is on the high side — check for scope creep",
            "start": 0,
            "end": 0,
            "category": "scope_creep",
        })

    score = max(10, 100 - mismatch_count * 18 - max(0, bullet_count - 14) * 3)

    return {
        "score": score,
        "label": "Title vs. responsibilities",
        "weight": 0.15,
        "flags": flags,
        "detected_title": title,
        "title_seniority_level": title_seniority,
        "responsibility_count": bullet_count,
        "summary": (
            f"Title: '{title}' (level {title_seniority}/6), "
            f"{mismatch_count} seniority mismatch(es), {bullet_count} responsibilities"
        ),
    }
