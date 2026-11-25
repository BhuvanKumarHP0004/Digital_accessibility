r"""Active PII Redaction Filter for Digital Accessibility System.

Protects sensitive citizen information:
1. 12-digit Indian Aadhaar numbers (\b\d{4}\s?\d{4}\s?\d{4}\b) -> [REDACTED_AADHAAR]
2. 4-6 digit OTP patterns proximate to security/OTP keywords -> [REDACTED_OTP]
"""
import re
from typing import Any, Dict, List, Union

# 12-digit Aadhaar pattern with optional space between 4-digit groups
AADHAAR_REGEX = re.compile(r"\b([2-9]\d{3}\s?\d{4}\s?\d{4})\b")

# OTP regex: 4 to 6 digits preceded or followed by keywords like otp, code, pin, verification
OTP_REGEX = re.compile(
    r"(?i)(?:(?:\botp|\bcode|\bpin|\bverification|\bpasscode)\D{0,10})(\b\d{4,6}\b)|(\b\d{4,6}\b)(?:\D{0,10}(?:\botp|\bcode|\bpin|\bverification|\bpasscode))"
)

def redact_sensitive_text(text: str) -> str:
    """Mask Aadhaar and OTP occurrences in arbitrary string."""
    if not text or not isinstance(text, str):
        return text

    # Redact Aadhaar first
    redacted = AADHAAR_REGEX.sub("[REDACTED_AADHAAR]", text)

    # Redact OTP patterns
    def replace_otp(match: re.Match) -> str:
        full_match = match.group(0)
        return re.sub(r"\b\d{4,6}\b", "[REDACTED_OTP]", full_match)

    redacted = OTP_REGEX.sub(replace_otp, redacted)
    return redacted

def redact_data_structure(data: Union[Dict, List, str, Any]) -> Any:
    """Recursively redact dictionaries, lists, and strings."""
    if isinstance(data, str):
        return redact_sensitive_text(data)
    elif isinstance(data, dict):
        return {k: redact_data_structure(v) for k, v in data.items()}
    elif isinstance(data, list):
        return [redact_data_structure(item) for item in data]
    return data
