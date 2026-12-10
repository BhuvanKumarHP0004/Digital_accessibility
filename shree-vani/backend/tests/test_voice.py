import io
import pytest
from unittest.mock import patch, MagicMock
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_tts_speak_post_success():
    with patch("app.services.tts_service.gTTS") as mock_gtts:
        instance = MagicMock()
        def fake_write(fp):
            fp.write(b"FAKE_MP3_AUDIO_STREAM")
        instance.write_to_fp.side_effect = fake_write
        mock_gtts.return_value = instance

        res = client.post("/api/voice/speak", json={"text": "Namaskara! Welcome.", "lang": "en"})
        assert res.status_code == 200
        assert res.headers["content-type"] == "audio/mpeg"
        assert res.content == b"FAKE_MP3_AUDIO_STREAM"

def test_tts_speak_empty_text():
    res = client.post("/api/voice/speak", json={"text": "   ", "lang": "en"})
    assert res.status_code == 400

def test_tts_speak_get_success():
    with patch("app.services.tts_service.gTTS") as mock_gtts:
        instance = MagicMock()
        def fake_write(fp):
            fp.write(b"GET_AUDIO_STREAM")
        instance.write_to_fp.side_effect = fake_write
        mock_gtts.return_value = instance

        res = client.get("/api/voice/speak?text=Hello&lang=en")
        assert res.status_code == 200
        assert res.headers["content-type"] == "audio/mpeg"
        assert res.content == b"GET_AUDIO_STREAM"

def test_transcribe_speech_whisper_base_success():
    fake_segment = MagicMock()
    fake_segment.text = "how to apply for disability pension"

    fake_info = MagicMock()
    fake_info.language = "en"
    fake_info.language_probability = 0.98

    fake_model = MagicMock()
    fake_model.transcribe.return_value = ([fake_segment], fake_info)

    with patch("app.services.whisper_service.get_whisper_model", return_value=fake_model):
        fake_audio = io.BytesIO(b"RIFFdummydataWAVEfmt ")
        res = client.post(
            "/api/voice/transcribe",
            files={"audio": ("sample.wav", fake_audio, "audio/wav")},
            data={"lang": "en"}
        )
        assert res.status_code == 200
        data = res.json()
        assert data["detected"] is True
        assert data["transcript"] == "how to apply for disability pension"
        assert data["engine"] == "whisper_base_74m"
