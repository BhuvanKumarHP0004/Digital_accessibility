"""Tests for PII redaction filter and scoring formula."""
import pytest
from app.services.pii_redaction import redact_sensitive_text, redact_data_structure
from app.services.scoring import calculate_accessibility_score, SCORING_VERSION

def test_aadhaar_redaction():
    # 12 digit format with spaces
    sample1 = "My Aadhaar number is 5489 1234 5678, please verify."
    redacted1 = redact_sensitive_text(sample1)
    assert "[REDACTED_AADHAAR]" in redacted1
    assert "5489" not in redacted1

    # 12 digit continuous
    sample2 = "User aadhaar: 987654321098."
    redacted2 = redact_sensitive_text(sample2)
    assert "[REDACTED_AADHAAR]" in redacted2
    assert "987654321098" not in redacted2

def test_otp_redaction():
    sample1 = "Your OTP is 482910 for login."
    redacted1 = redact_sensitive_text(sample1)
    assert "[REDACTED_OTP]" in redacted1
    assert "482910" not in redacted1

    sample2 = "Enter verification code 8392 to continue."
    redacted2 = redact_sensitive_text(sample2)
    assert "[REDACTED_OTP]" in redacted2
    assert "8392" not in redacted2

def test_unrelated_numbers_preserved():
    sample = "Bus number 215 departs at 10:30 AM with route code 42."
    redacted = redact_sensitive_text(sample)
    assert "215" in redacted
    assert "42" in redacted

def test_scoring_formula():
    # 0 violations -> 100 Compliant
    score, status = calculate_accessibility_score(0, 0, 0, 0)
    assert score == 100
    assert status == "Compliant"

    # 1 critical (12), 2 serious (12), 2 moderate (6), 2 minor (2) = 100 - 32 = 68 -> Partially Accessible
    score, status = calculate_accessibility_score(1, 2, 2, 2)
    assert score == 68
    assert status == "Partially Accessible"

    # 5 critical (60), 5 serious (30), 4 moderate (12) = 100 - 102 -> max(0, -2) = 0 -> Inaccessible
    score, status = calculate_accessibility_score(5, 5, 4, 0)
    assert score == 0
    assert status == "Inaccessible"


def test_demo_seed_scores_match_database():
    """Every portal score stored in the database must equal the value
    computed from its violation rows.  If any value differs, the test fails.

    This guarantees NO typed-in scores: all numbers have a visible basis.
    """
    import json
    import sqlite3
    from pathlib import Path
    from collections import Counter
    from app.services.database import DB_DIR, DB_PATH, SEED_FILE, init_db

    # Ensure database is seeded
    init_db()

    # Load seed file
    with open(SEED_FILE, "r", encoding="utf-8") as f:
        seed_data = json.load(f)

    # Connect to seeded database
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row

    for portal_seed in seed_data.get("portals", []):
        portal_id = portal_seed["id"]
        violations = portal_seed.get("violations", [])

        # Count violations by impact from seed JSON
        impact_counts: Counter = Counter()
        for v in violations:
            impact_counts[v.get("impact", "minor")] += 1

        crit = impact_counts.get("critical", 0)
        serious = impact_counts.get("serious", 0)
        moderate = impact_counts.get("moderate", 0)
        minor = impact_counts.get("minor", 0)

        # Compute expected score
        expected_score, expected_status = calculate_accessibility_score(crit, serious, moderate, minor)

        # Fetch stored portal
        row = conn.execute("SELECT score, status, critical_violations, serious_violations, moderate_violations, minor_violations FROM portals WHERE id = ?", (portal_id,)).fetchone()
        assert row is not None, f"Portal {portal_id} not found in database"

        stored = dict(row)

        # Assert violation counts match
        assert stored["critical_violations"] == crit, \
            f"{portal_id}: critical_violations {stored['critical_violations']} != {crit}"
        assert stored["serious_violations"] == serious, \
            f"{portal_id}: serious_violations {stored['serious_violations']} != {serious}"
        assert stored["moderate_violations"] == moderate, \
            f"{portal_id}: moderate_violations {stored['moderate_violations']} != {moderate}"
        assert stored["minor_violations"] == minor, \
            f"{portal_id}: minor_violations {stored['minor_violations']} != {minor}"

        # Assert score matches
        assert stored["score"] == expected_score, \
            f"{portal_id}: stored score {stored['score']} != computed score {expected_score}"
        assert stored["status"] == expected_status, \
            f"{portal_id}: stored status '{stored['status']}' != computed status '{expected_status}'"

    conn.close()


def test_field_observations_have_no_score():
    """Field observation records must NEVER have a score, status, or
    violation count.  They are qualitative notes, not scored audits.

    This test fails if any field_observation entry in the seed JSON
    contains score, status, critical_violations, or similar keys.
    """
    import json
    from app.services.database import SEED_FILE

    with open(SEED_FILE, "r", encoding="utf-8") as f:
        seed_data = json.load(f)

    forbidden_keys = {
        "score", "status", "critical_violations", "serious_violations",
        "moderate_violations", "minor_violations", "violations",
    }

    for obs in seed_data.get("field_observations", []):
        present = forbidden_keys & set(obs.keys())
        assert len(present) == 0, (
            f"Field observation {obs['id']} must not have scoring keys, "
            f"but found: {present}"
        )
