"""Multimodal AI Assistant router with Gemini integration and active PII redaction."""
from fastapi import APIRouter
from ..schemas.schemas import AssistantChatRequest, AssistantChatResponse, ISLLandmarkRequest, ISLLandmarkResponse
from ..services.gemini_service import process_assistant_chat
from ..services.isl_classifier import get_isl_classifier

router = APIRouter(prefix="/assistant", tags=["assistant"])

@router.post("/chat", response_model=AssistantChatResponse)
def assistant_chat(req: AssistantChatRequest):
    """Handle citizen chat inquiry with PII redaction and Gemini / Demo fallback."""
    res = process_assistant_chat(req.message, req.input_channel)
    return AssistantChatResponse(**res)

@router.post("/recognize-gesture", response_model=ISLLandmarkResponse)
def recognize_gesture(req: ISLLandmarkRequest):
    """Classify 21 hand landmarks using trained neural network model."""
    classifier = get_isl_classifier()
    features = classifier.normalize_landmarks(req.landmarks)
    result = classifier.predict(features)
    return ISLLandmarkResponse(**result)
