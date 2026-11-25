"""Deterministic, versioned accessibility scoring engine for Shree Vani.

Formula:
  Score = max(0, round(100 - (Critical * 12 + Serious * 6 + Moderate * 3 + Minor * 1)))

Classification:
  - Score >= 85      : Compliant
  - Score 50 to 84   : Partially Accessible
  - Score < 50       : Inaccessible
"""

SCORING_VERSION = "score-v1"

def calculate_accessibility_score(
    critical: int, serious: int, moderate: int, minor: int
) -> tuple[int, str]:
    """Calculate deterministic score from violation counts."""
    deductions = (critical * 12) + (serious * 6) + (moderate * 3) + (minor * 1)
    raw_score = 100 - deductions
    score = max(0, round(raw_score))

    if score >= 85:
        status = "Compliant"
    elif score >= 50:
        status = "Partially Accessible"
    else:
        status = "Inaccessible"

    return score, status
