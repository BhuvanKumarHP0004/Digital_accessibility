from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from ..services.whisper_service import transcribe_audio_whisper_flow

router = APIRouter(prefix="/voice", tags=["voice"])

@router.post("/transcribe")
async def transcribe_speech(
    audio: UploadFile = File(...),
    lang: str = Form("en")
):
    """
    Transcribe uploaded user microphone audio using Whisper Flow API
    with automatic audio normalization and multi-engine speech recognition.
    """
    try:
        audio_bytes = await audio.read()
        if not audio_bytes:
            raise HTTPException(status_code=400, detail="Empty audio recording uploaded")

        filename = audio.filename or "recording.wav"
        result = transcribe_audio_whisper_flow(audio_bytes, filename=filename, lang=lang)

        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Whisper flow transcription failed: {str(e)}")
