"""Multimodal AI Assistant router with active PII redaction filter."""
from fastapi import APIRouter
from ..schemas.schemas import AssistantChatRequest, AssistantChatResponse
from ..services.pii_redaction import redact_sensitive_text

router = APIRouter(prefix="/assistant", tags=["assistant"])

@router.post("/chat", response_model=AssistantChatResponse)
def assistant_chat(req: AssistantChatRequest):
    # Step 1: Active PII Redaction Filter
    clean_input = redact_sensitive_text(req.message)

    # Step 2: Intent classification & localized demo response
    lower_input = clean_input.lower()

    if "aadhaar" in lower_input or "otp" in lower_input or "privacy" in lower_input:
        reply = (
            "Your privacy is our civic priority. Shree Vani's active on-device filter has redacted any sensitive "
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

    elif "isl" in lower_input or "sign" in lower_input or req.input_channel == "isl":
        reply = (
            "Indian Sign Language (ISL) gesture sequence received. Shree Vani is designed to communicate with deaf citizens "
            "using visual feedback, ISL recognition, and 3D signing avatars without mandating voice calls."
        )
        intent = "sign_language_interaction"
        suggestions = ["Explain welfare scheme in ISL", "Submit visual grievance", "Repeat explanation with avatar"]

    else:
        reply = (
            "Namaskara! I am Shree Vani Civic Assistant. I can help you understand public welfare schemes, navigate government portals, "
            "and identify accessible services across Karnataka. How may I assist you today?"
        )
        intent = "general_civic_inquiry"
        suggestions = ["How to audit a government website", "Field survey findings in Hassan", "Know your digital rights under RPwD Act"]

    return AssistantChatResponse(
        response_text=reply,
        detected_intent=intent,
        suggested_actions=suggestions,
        privacy_badge="Local Filter Active – No Raw PII Logged",
        model_status="Local Demo Agent Active (Ollama Standby)",
        redacted_input=clean_input,
        regional_audio_available=True
    )
