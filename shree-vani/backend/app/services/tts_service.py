import io
import logging
from gtts import gTTS

logger = logging.getLogger(__name__)

# Supported Indian language voice codes
LANG_MAP = {
    "en": "en",
    "kn": "kn",
    "hi": "hi",
    "ta": "ta",
    "te": "te",
    "mr": "mr",
    "bn": "bn",
    "gu": "gu",
}

def generate_speech(text: str, lang: str = "en", slow: bool = False) -> bytes:
    """
    Generate audio bytes (MP3) using Google Text-to-Speech (gTTS).
    """
    if not text or not text.strip():
        raise ValueError("Text cannot be empty for TTS generation")

    target_lang = LANG_MAP.get(lang.lower(), "en")
    logger.info(f"Generating gTTS audio for {len(text)} chars in language '{target_lang}'")

    tts = gTTS(text=text.strip(), lang=target_lang, slow=slow)
    fp = io.BytesIO()
    tts.write_to_fp(fp)
    fp.seek(0)
    return fp.read()
