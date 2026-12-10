import io
import logging
import tempfile
import os
import subprocess
import speech_recognition as sr
from pydub import AudioSegment

logger = logging.getLogger(__name__)

LANG_LOCALE_MAP = {
    "en": "en-IN",
    "kn": "kn-IN",
    "hi": "hi-IN",
    "ta": "ta-IN",
    "te": "te-IN",
}

def transcribe_audio_bytes(audio_bytes: bytes, filename: str = "audio.wav", lang: str = "en") -> str:
    """
    Transcribe audio bytes using Google Speech Recognition (free cloud API)
    with multi-tier conversion fallback (direct WAV/PCM, ffmpeg CLI, and pydub).
    """
    if not audio_bytes:
        raise ValueError("Empty audio payload")

    target_locale = LANG_LOCALE_MAP.get(lang.lower(), "en-IN")
    recognizer = sr.Recognizer()

    # Determine input extension
    suffix = os.path.splitext(filename)[1] or ".webm"
    if not suffix.startswith("."):
        suffix = "." + suffix

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp_in:
        temp_in.write(audio_bytes)
        temp_in_path = temp_in.name

    temp_wav_path = temp_in_path + ".converted.wav"

    try:
        converted = False
        
        # 1. Try direct ffmpeg command line (fastest & most reliable for webm/ogg/opus/wav)
        try:
            cmd = [
                "ffmpeg", "-y", "-i", temp_in_path,
                "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
                temp_wav_path
            ]
            res = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=10)
            if res.returncode == 0 and os.path.exists(temp_wav_path) and os.path.getsize(temp_wav_path) > 44:
                converted = True
        except Exception as e:
            logger.warning(f"ffmpeg conversion failed: {e}")

        # 2. Fallback to pydub if ffmpeg CLI failed
        if not converted:
            try:
                sound = AudioSegment.from_file(temp_in_path)
                sound = sound.set_frame_rate(16000).set_channels(1).set_sample_width(2)
                sound.export(temp_wav_path, format="wav")
                converted = True
            except Exception as e:
                logger.warning(f"pydub conversion failed: {e}")

        # 3. If conversion succeeded, read converted WAV
        if converted and os.path.exists(temp_wav_path):
            with sr.AudioFile(temp_wav_path) as source:
                audio_data = recognizer.record(source)
        else:
            # Attempt to read original file directly as AudioFile
            with sr.AudioFile(temp_in_path) as source:
                audio_data = recognizer.record(source)

        text = recognizer.recognize_google(audio_data, language=target_locale)
        logger.info(f"Google Speech Recognition recognized text: '{text}'")
        return text
    except sr.UnknownValueError:
        logger.warning("Google Speech Recognition could not detect words in audio")
        return ""
    except sr.RequestError as e:
        logger.error(f"Google Speech Recognition service error: {e}")
        raise RuntimeError(f"Speech recognition service unavailable: {e}")
    finally:
        for p in [temp_in_path, temp_wav_path]:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except Exception:
                    pass
