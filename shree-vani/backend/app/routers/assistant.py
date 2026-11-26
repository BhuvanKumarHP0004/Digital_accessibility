"""Multimodal AI Assistant router with Gemini integration and active PII redaction."""
from fastapi import APIRouter
from ..schemas.schemas import AssistantChatRequest, AssistantChatResponse
from ..services.gemini_service import process_assistant_chat

router = APIRouter(prefix="/assistant", tags=["assistant"])

@router.post("/chat", response_model=AssistantChatResponse)
def assistant_chat(req: AssistantChatRequest):
    """Handle citizen chat inquiry with PII redaction and Gemini / Demo fallback."""
    res = process_assistant_chat(req.message, req.input_channel)
    return AssistantChatResponse(**res)
