import io
import logging
import tempfile
import os
import subprocess
import speech_recognition as sr
from pydub import AudioSegment

logger = logging.getLogger(__name__)

# Lazy singleton instance for Whisper base model (74M parameters)
_whisper_base_model = None

BASE_MODEL_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "..", "models", "whisper-base")
)

def get_whisper_model():
    global _whisper_base_model
    if _whisper_base_model is None:
        try:
            from faster_whisper import WhisperModel
            if os.path.isdir(BASE_MODEL_DIR):
                logger.info(f"Loading local Whisper 'base' (74M) model from {BASE_MODEL_DIR}")
                _whisper_base_model = WhisperModel(BASE_MODEL_DIR, device="cpu", compute_type="int8")
            else:
                logger.info("Loading Whisper 'base' model via faster-whisper hub...")
                _whisper_base_model = WhisperModel("base", device="cpu", compute_type="int8")
        except Exception as e:
            logger.warning(f"Failed to initialize faster-whisper base model: {e}")
            _whisper_base_model = None
    return _whisper_base_model

LANG_LOCALE_MAP = {
    "en": "en-IN",
    "kn": "kn-IN",
    "hi": "hi-IN",
    "ta": "ta-IN",
    "te": "te-IN",
}

def transcribe_audio_whisper_flow(audio_bytes: bytes, filename: str = "audio.wav", lang: str = "en") -> dict:
    """
    Transcribes audio using Whisper base (74M, ~1GB VRAM/RAM footprint, ~7x realtime):
    1. Converts/normalizes audio to standard 16kHz mono WAV.
    2. Runs offline inference with Whisper 'base' (74M) model on CPU.
    3. Seamlessly falls back to cloud Google Speech Recognition if Whisper encounters unintelligible audio.
    """
    if not audio_bytes:
        raise ValueError("Empty audio payload")

    suffix = os.path.splitext(filename)[1] or ".wav"
    if not suffix.startswith("."):
        suffix = "." + suffix

    with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as temp_in:
        temp_in.write(audio_bytes)
        temp_in_path = temp_in.name

    temp_wav_path = temp_in_path + ".clean.wav"

    try:
        # Convert audio to clean 16kHz mono PCM WAV via ffmpeg / pydub
        converted = False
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

        if not converted:
            try:
                sound = AudioSegment.from_file(temp_in_path)
                sound = sound.set_frame_rate(16000).set_channels(1).set_sample_width(2)
                sound.export(temp_wav_path, format="wav")
                converted = True
            except Exception as e:
                logger.warning(f"pydub audio conversion failed: {e}")

        clean_path = temp_wav_path if (converted and os.path.exists(temp_wav_path)) else temp_in_path

        # Step 1: Run local Whisper base (74M) model
        whisper_model = get_whisper_model()
        if whisper_model:
            try:
                whisper_lang = lang if lang in ["en", "hi", "kn", "ta", "te"] else "en"
                segments, info = whisper_model.transcribe(
                    clean_path,
                    beam_size=5,
                    language=whisper_lang if whisper_lang != "en" else "en",
                    vad_filter=True,
                    vad_parameters=dict(min_silence_duration_ms=500),
                )
                text_segments = [s.text.strip() for s in segments if s.text.strip()]
                transcript = " ".join(text_segments).strip()

                if transcript:
                    logger.info(f"Whisper base (74M) transcribed: '{transcript}' (lang: {info.language}, prob: {info.language_probability:.2f})")
                    return {
                        "transcript": transcript,
                        "engine": "whisper_base_74m",
                        "detected": True
                    }
            except Exception as e:
                logger.warning(f"Whisper base inference failed, falling back: {e}")

        # Step 2: Fallback to Google Speech Recognition with Indian locale
        recognizer = sr.Recognizer()
        target_locale = LANG_LOCALE_MAP.get(lang.lower(), "en-IN")

        with sr.AudioFile(clean_path) as source:
            audio_data = recognizer.record(source)

        transcript = recognizer.recognize_google(audio_data, language=target_locale)
        logger.info(f"Fallback speech recognition transcribed: '{transcript}'")
        return {
            "transcript": transcript,
            "engine": "google_speech_recognition",
            "detected": bool(transcript)
        }

    except sr.UnknownValueError:
        logger.warning("No intelligible speech detected in audio")
        return {
            "transcript": "",
            "engine": "whisper_base_74m",
            "detected": False
        }
    except Exception as e:
        logger.error(f"Speech transcription error: {e}")
        return {
            "transcript": "",
            "engine": "whisper_base_74m",
            "detected": False
        }
    finally:
        for p in [temp_in_path, temp_wav_path]:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except Exception:
                    pass
