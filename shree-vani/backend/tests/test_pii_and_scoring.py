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
