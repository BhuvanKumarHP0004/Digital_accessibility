from fastapi import APIRouter, HTTPException, Query, Response
from pydantic import BaseModel
from ..services.tts_service import generate_speech

router = APIRouter(prefix="/voice", tags=["voice"])

class TTSRequest(BaseModel):
    text: str
    lang: str = "en"
    slow: bool = False

@router.post("/speak")
async def text_to_speech(payload: TTSRequest):
    """
    Synthesize text into speech audio MP3 using Google TTS.
    """
    if not payload.text or not payload.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    try:
        audio_data = generate_speech(payload.text, lang=payload.lang, slow=payload.slow)
        return Response(content=audio_data, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")

@router.get("/speak")
async def text_to_speech_get(
    text: str = Query(..., description="Text to speak"),
    lang: str = Query("en", description="Language code (en, kn, hi)"),
    slow: bool = Query(False, description="Speak slowly")
):
    """
    Synthesize text into speech audio via GET (convenient for direct <audio> src).
    """
    if not text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    try:
        audio_data = generate_speech(text, lang=lang, slow=slow)
        return Response(content=audio_data, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"TTS generation failed: {str(e)}")
