"""Gemini AI client service with strict PII redaction and honest model status.

Rules:
- Key read from backend/.env as GEMINI_API_KEY.
- Model read from backend/.env as GEMINI_MODEL (never hardcoded).
- Redacts Aadhaar and OTP patterns first before sending to Gemini.
- Never sends camera frames, audio, or biometric landmarks.
- Honest status badge:
  * "Gemini connected (cloud)"
  * "Demo agent (no API key)"
  * "Gemini error: <real reason>"
- On no key or error, falls back to the labelled demo agent and says so in the chat bubble.
"""

import os
from pathlib import Path
from typing import Dict, Any, Optional
import httpx

# Load .env file from backend directory if present
try:
    from dotenv import load_dotenv
    env_path = Path(__file__).resolve().parent.parent.parent / ".env"
    if env_path.exists():
        load_dotenv(dotenv_path=env_path)
except ImportError:
    pass

from .pii_redaction import redact_sensitive_text

DEFAULT_FALLBACK_MODEL = "gemini-2.5-flash"


def get_gemini_config() -> tuple[str, str]:
    """Return (api_key, model) from environment variables."""
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "").strip() or DEFAULT_FALLBACK_MODEL
    return api_key, model


def generate_demo_response(clean_input: str, input_channel: str = "text") -> tuple[str, str, list[str]]:
    """Generate localized, deterministic demo response based on civic keywords."""
    lower_input = clean_input.lower()

    if "aadhaar" in lower_input or "otp" in lower_input or "privacy" in lower_input:
        reply = (
            "Your privacy is our civic priority. The active on-device filter has redacted any sensitive "
            "digits before processing. Never share your unmasked OTP or Aadhaar numbers at unverified kiosks."
        )
        intent = "privacy_and_identity_guidance"
        suggestions = ["How to apply for pension safely", "Check kiosk accessibility", "Report CAPTCHA barrier"]

    elif "pension" in lower_input or "sandhya" in lower_input:
        reply = (
            "To apply for the Sandhya Suraksha pension scheme independently: 1) Obtain your age certificate or voter ID. "
            "2) Ensure bank account is DBT enabled. 3) Visit the Seva Sindhu or Nadakacheri portal using an accessible screen-reader profile. "
            "Would you like guidance on the application form fields?"
        )
        intent = "scheme_application_guidance"
        suggestions = ["List required documents", "Guide me through form inputs", "Find nearest Karnataka One centre"]

    elif "bus" in lower_input or "ksrtc" in lower_input or "ticket" in lower_input:
        reply = (
            "For KSRTC bus concessions: Eligible persons with disabilities receive travel concessions under Government orders. "
            "Carry your UDID card or disability pass during travel. Seat reservations can be made via the accessible Awatar portal."
        )
        intent = "public_transport_assistance"
        suggestions = ["How to apply for disability bus pass", "Schedule of low-floor buses", "Audio-visual transit alerts"]

    elif "isl" in lower_input or "sign" in lower_input or input_channel == "isl":
        reply = (
            "Indian Sign Language (ISL) gesture sequence received. This system is designed to communicate with deaf citizens "
            "using visual feedback, ISL recognition, and 3D signing avatars without mandating voice calls."
        )
        intent = "sign_language_interaction"
        suggestions = ["Explain welfare scheme in ISL", "Submit visual grievance", "Repeat explanation with avatar"]

    else:
        reply = (
            "Namaskara! I am your Civic Assistant. I can help you understand public welfare schemes, navigate government portals, "
            "and identify accessible services across Karnataka. How may I assist you today?"
        )
        intent = "general_civic_inquiry"
        suggestions = ["How to audit a government website", "Field survey findings in Hassan", "Know your digital rights under RPwD Act"]

    return reply, intent, suggestions


def call_gemini_api(redacted_message: str, api_key: str, model: str) -> str:
    """Send redacted prompt to Google Gemini REST API.

    Never transmits camera frames, biometric landmarks, or raw identity numbers.
    """
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"

    system_instruction = (
        "You are Shree Vani Civic Multimodal Assistant, an accessible public welfare assistant "
        "for citizens in Karnataka, India. Guide citizens on government welfare schemes "
        "(Sandhya Suraksha pension, KSRTC bus concession, citizen certificates), digital accessibility "
        "standards (WCAG 2.2 AA, GIGW 3.0), and the Rights of Persons with Disabilities (RPwD) Act 2016 "
        "(Sections 42 & 46). Keep answers clear, accessible, and structured."
    )

    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": f"{system_instruction}\n\nCitizen Inquiry: {redacted_message}"}]
            }
        ],
        "generationConfig": {
            "temperature": 0.4,
            "maxOutputTokens": 600,
        }
    }

    with httpx.Client(timeout=15.0) as client:
        response = client.post(url, json=payload)
        response.raise_for_status()
        data = response.json()

    candidates = data.get("candidates", [])
    if not candidates:
        raise ValueError("Gemini returned empty candidate response")

    parts = candidates[0].get("content", {}).get("parts", [])
    if not parts or "text" not in parts[0]:
        raise ValueError("Gemini candidate did not contain text content")

    return parts[0]["text"].strip()


def process_assistant_chat(raw_message: str, input_channel: str = "text") -> Dict[str, Any]:
    """Process a citizen chat inquiry.

    Flow:
    1. Redact Aadhaar & OTP immediately.
    2. Read API key & model from env.
    3. If no key, return honest demo agent status & labelled demo response.
    4. If key exists, call Gemini with ONLY redacted text.
    5. On error, return honest error status & labelled fallback demo response.
    """
    # Step 1: Strict PII redaction
    clean_input = redact_sensitive_text(raw_message)

    # Step 2: Read config
    api_key, model = get_gemini_config()

    privacy_badge = "Typed text is sent to Google Gemini after personal numbers (Aadhaar & OTP) are hidden on-device"

    # Step 3: No API key provided -> Demo agent
    if not api_key:
        demo_text, intent, suggestions = generate_demo_response(clean_input, input_channel)
        labeled_text = f"[Demo agent (no API key)] {demo_text}"
        return {
            "response_text": labeled_text,
            "detected_intent": intent,
            "suggested_actions": suggestions,
            "privacy_badge": "Local Demo Mode – No Cloud Transmission",
            "model_status": "Demo agent (no API key)",
            "redacted_input": clean_input,
            "regional_audio_available": True,
        }

    # Step 4: Call Gemini
    try:
        reply_text = call_gemini_api(clean_input, api_key, model)
        return {
            "response_text": reply_text,
            "detected_intent": "gemini_civic_guidance",
            "suggested_actions": [
                "Ask a follow-up question",
                "Learn about RPwD Act Sections 42 & 46",
                "Check digital accessibility guidelines (GIGW 3.0)",
            ],
            "privacy_badge": privacy_badge,
            "model_status": "Gemini connected (cloud)",
            "redacted_input": clean_input,
            "regional_audio_available": True,
        }
    except Exception as exc:
        # Extract honest error reason
        err_msg = str(exc)
        if hasattr(exc, "response") and exc.response is not None:
            try:
                err_json = exc.response.json()
                err_msg = err_json.get("error", {}).get("message", f"HTTP {exc.response.status_code}")
            except Exception:
                err_msg = f"HTTP {exc.response.status_code}: {exc.response.text[:100]}"

        demo_text, intent, suggestions = generate_demo_response(clean_input, input_channel)
        labeled_fallback = f"[Demo agent fallback - Gemini error: {err_msg}] {demo_text}"

        return {
            "response_text": labeled_fallback,
            "detected_intent": intent,
            "suggested_actions": suggestions,
            "privacy_badge": privacy_badge,
            "model_status": f"Gemini error: {err_msg}",
            "redacted_input": clean_input,
            "regional_audio_available": True,
        }
