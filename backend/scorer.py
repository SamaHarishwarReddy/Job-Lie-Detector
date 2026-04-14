"""
scorer.py — Weighted score aggregator
Combines results from all 5 analysers into a final honesty score,
merges all flags, and produces a human-readable verdict.
"""

from __future__ import annotations


THRESHOLDS = [
    (80, "Trustworthy",  "This listing appears specific and transparent. Salary is clear and responsibilities are well-defined."),
    (60, "Suspicious",   "Some red flags detected. Proceed with caution and ask direct questions in the interview."),
    (40, "Misleading",   "Multiple red flags. This listing likely overpromises and underspecifies important details."),
    (0,  "Deceptive",    "Serious concerns detected. This listing shows strong signs of manipulation or dishonesty."),
]


def _verdict(score: int) -> tuple[str, str]:
    for threshold, label, description in THRESHOLDS:
        if score >= threshold:
            return label, description
    return THRESHOLDS[-1][1], THRESHOLDS[-1][2]


def compute_final_score(analyser_results: list[dict]) -> dict:
    weighted_sum = 0.0
    total_weight = 0.0

    for result in analyser_results:
        w = result.get("weight", 0)
        s = result.get("score", 0)
        weighted_sum += w * s
        total_weight += w

    final_score = int(round(weighted_sum / total_weight)) if total_weight else 0

    # Merge all flags, deduplicate exact phrase+start pairs
    all_flags = []
    seen_spans = set()
    for result in analyser_results:
        for flag in result.get("flags", []):
            key = (flag.get("phrase", "").lower().strip(), flag.get("start", -1))
            if key not in seen_spans:
                seen_spans.add(key)
                all_flags.append(flag)

    # Sort flags by position in text
    all_flags.sort(key=lambda f: f.get("start", 0))

    verdict_label, verdict_description = _verdict(final_score)

    breakdown = [
        {
            "label": r["label"],
            "score": r["score"],
            "weight": r["weight"],
            "contribution": int(round(r["weight"] * r["score"])),
            "summary": r.get("summary", ""),
        }
        for r in analyser_results
    ]

    return {
        "honesty_score": final_score,
        "verdict": verdict_label,
        "verdict_description": verdict_description,
        "breakdown": breakdown,
        "flags": all_flags,
        "flag_counts": {
            "vague": sum(1 for f in all_flags if f.get("category") == "vague"),
            "salary": sum(1 for f in all_flags if "salary" in f.get("category", "")),
            "manipulation": sum(1 for f in all_flags if f.get("category") == "manipulation"),
            "title_mismatch": sum(1 for f in all_flags if f.get("category") in ("title_mismatch", "scope_creep")),
            "red_flag": sum(1 for f in all_flags if f.get("category") == "red_flag"),
            "positive": sum(1 for f in all_flags if f.get("category") == "positive_signal"),
        },
    }
