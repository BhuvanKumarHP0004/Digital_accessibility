"""Unit tests for Gemini AI assistant integration (F4).

Verifies:
1. PII (Aadhaar & OTP) is strictly redacted before any Gemini API call.
2. When no GEMINI_API_KEY is present, system uses honest 'Demo agent (no API key)' status
   and prepends '[Demo agent (no API key)]' to the response.
3. Successful Gemini API call yields 'Gemini connected (cloud)' status.
4. When Gemini returns an error (HTTP error, invalid key), system yields
   'Gemini error: <reason>' status and falls back to the labelled demo agent.
5. No real Gemini calls are ever made in tests.
"""

import os
from unittest.mock import patch, MagicMock
import pytest
import httpx
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_gemini_no_api_key_returns_demo_agent(monkeypatch):
    """When GEMINI_API_KEY is empty/unset, honest demo agent is returned."""
    monkeypatch.setenv("GEMINI_API_KEY", "")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")

    res = client.post("/api/assistant/chat", json={
        "message": "How do I apply for the Sandhya Suraksha pension?",
        "input_channel": "text"
    })
    assert res.status_code == 200
    data = res.json()

    assert data["model_status"] == "Demo agent (no API key)"
    assert "[Demo agent (no API key)]" in data["response_text"]
    assert "pension" in data["response_text"].lower() or "sandhya" in data["response_text"].lower()


def test_gemini_pii_redacted_before_api_call(monkeypatch):
    """PII must be masked BEFORE any text is passed to Gemini."""
    captured_prompt = None

    def mock_call_gemini(redacted_message: str, api_key: str, model: str) -> str:
        nonlocal captured_prompt
        captured_prompt = redacted_message
        return "Guidance for citizen after secure verification."

    monkeypatch.setenv("GEMINI_API_KEY", "mock-test-key-12345")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-test-model")

    with patch("app.services.gemini_service.call_gemini_api", side_effect=mock_call_gemini):
        res = client.post("/api/assistant/chat", json={
            "message": "My Aadhaar is 5489 1234 5678 and OTP is 987654. Can I apply for bus concession?",
            "input_channel": "text"
        })
        assert res.status_code == 200
        data = res.json()

        # The mocked prompt sent to Gemini must be sanitized
        assert captured_prompt is not None
        assert "[REDACTED_AADHAAR]" in captured_prompt
        assert "[REDACTED_OTP]" in captured_prompt
        assert "5489" not in captured_prompt
        assert "987654" not in captured_prompt

        assert data["model_status"] == "Gemini connected (cloud)"
        assert data["response_text"] == "Guidance for citizen after secure verification."


def test_gemini_successful_cloud_response(monkeypatch):
    """When Gemini succeeds, status is 'Gemini connected (cloud)' and text is delivered."""
    monkeypatch.setenv("GEMINI_API_KEY", "mock-valid-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-custom-pro")

    mock_gemini_reply = (
        "Under Section 42 of the RPwD Act 2016, all government online services "
        "must comply with WCAG 2.1 Level AA and GIGW 3.0 accessibility standards."
    )

    with patch("app.services.gemini_service.call_gemini_api", return_value=mock_gemini_reply):
        res = client.post("/api/assistant/chat", json={
            "message": "What are public digital accessibility mandates?",
            "input_channel": "text"
        })
        assert res.status_code == 200
        data = res.json()

        assert data["model_status"] == "Gemini connected (cloud)"
        assert data["response_text"] == mock_gemini_reply
        assert "Google Gemini" in data["privacy_badge"]


def test_gemini_api_error_returns_visible_error_and_fallback(monkeypatch):
    """When Gemini returns an error, status shows 'Gemini error: <reason>'

    and chat bubble honestly displays the fallback demo response.
    """
    monkeypatch.setenv("GEMINI_API_KEY", "invalid-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-2.5-flash")

    # Mock HTTP 400 API_KEY_INVALID error from Gemini
    request = httpx.Request("POST", "https://generativelanguage.googleapis.com")
    response = httpx.Response(400, request=request, json={
        "error": {
            "code": 400,
            "message": "API_KEY_INVALID: The provided API key is expired or invalid."
        }
    })
    http_error = httpx.HTTPStatusError("400 Client Error", request=request, response=response)

    with patch("app.services.gemini_service.call_gemini_api", side_effect=http_error):
        res = client.post("/api/assistant/chat", json={
            "message": "Tell me about KSRTC bus concessions",
            "input_channel": "text"
        })
        assert res.status_code == 200
        data = res.json()

        # Honest status badge with real reason
        assert data["model_status"].startswith("Gemini error:")
        assert "API_KEY_INVALID" in data["model_status"]

        # Honest chat bubble prefix
        assert "[Demo agent fallback - Gemini error:" in data["response_text"]
        assert "API_KEY_INVALID" in data["response_text"]
        # Fallback still gives civic answer
        assert "ksrtc" in data["response_text"].lower() or "concession" in data["response_text"].lower()


def test_gemini_model_read_from_env(monkeypatch):
    """Model name must come from GEMINI_MODEL env variable, never hardcoded."""
    from app.services.gemini_service import get_gemini_config

    monkeypatch.setenv("GEMINI_API_KEY", "some-key")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-1.5-pro-experimental")
    key, model = get_gemini_config()
    assert model == "gemini-1.5-pro-experimental"
