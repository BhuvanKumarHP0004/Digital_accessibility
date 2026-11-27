"""
Unit & Integration Tests for Live Indian Sign Language (ISL) 3D Gesture Engine.

Tests:
1. Tokenization of raw sentences into continuous gesture streams.
2. Compound phrase resolution (e.g. 'NAMASKARA', 'THANK YOU', 'HELP ME').
3. Multi-character words with A-Z fingerspelling fallback.
4. Digit recognition and kinematics (1 to 9).
5. Bimanual (two-handed) vs Unimanual sign verification.
6. Finger angle flexion and spread validation matching MediaPipe 21-landmark topology.
7. REST API endpoint /api/sign/translate and /api/sign/poses.
"""

import pytest
from fastapi.testclient import TestClient
from app import app
from core.gesture_poses import (
    ISL_GESTURE_CATALOG,
    get_gesture_pose,
    tokenize_text_to_isl,
    POSE_REST,
    PHRASE_MAPPINGS
)

client = TestClient(app)


def test_gesture_catalog_completeness():
    """Verify that all 35 alphanumeric classes (1-9, A-Z) exist in the 3D pose catalog."""
    expected_digits = [str(i) for i in range(1, 10)]
    expected_alphabets = [chr(c) for c in range(ord('A'), ord('Z') + 1)]

    for d in expected_digits:
        assert d in ISL_GESTURE_CATALOG, f"Missing digit pose {d}"
        pose = ISL_GESTURE_CATALOG[d]
        assert pose.category == "digit"
        assert len(pose.right_hand.thumb.curl) == 3
        assert len(pose.right_hand.index.curl) == 3
        assert len(pose.right_hand.middle.curl) == 3
        assert len(pose.right_hand.ring.curl) == 3
        assert len(pose.right_hand.pinky.curl) == 3

    for a in expected_alphabets:
        assert a in ISL_GESTURE_CATALOG, f"Missing alphabet pose {a}"
        pose = ISL_GESTURE_CATALOG[a]
        assert pose.category == "alphabet"


def test_bimanual_signs_definition():
    """Verify authentic ISL two-handed signs have active left and right arm kinematics."""
    bimanual_signs = ["A", "B", "D", "F", "G", "H", "K", "M", "N", "P", "Q", "S", "T", "W", "X", "Z"]
    for sign in bimanual_signs:
        pose = ISL_GESTURE_CATALOG[sign]
        assert pose.is_two_handed is True, f"Sign {sign} must be marked two-handed"
        # Ensure left arm has non-zero elevation or flexion
        assert any(abs(v) > 0.05 for v in pose.left_arm.shoulder + pose.left_arm.elbow), (
            f"Sign {sign} left arm must have active kinematics"
        )
        # Ensure right arm has non-zero elevation or flexion
        assert any(abs(v) > 0.05 for v in pose.right_arm.shoulder + pose.right_arm.elbow), (
            f"Sign {sign} right arm must have active kinematics"
        )


def test_finger_articulation_matching_mediapipe():
    """Verify finger curl and spread data structure conforms to 21-landmark topology."""
    pose_1 = ISL_GESTURE_CATALOG["1"]
    # Digit 1: Index is straight (curl ~0), other fingers curled (>1.0)
    assert pose_1.right_hand.index.curl[0] == 0.0
    assert pose_1.right_hand.middle.curl[0] > 1.0
    assert pose_1.right_hand.ring.curl[0] > 1.0
    assert pose_1.right_hand.pinky.curl[0] > 1.0

    pose_5 = ISL_GESTURE_CATALOG["5"]
    # Digit 5: All fingers open (curl == 0), spread > 0
    assert pose_5.right_hand.thumb.curl == [0.0, 0.0, 0.0]
    assert pose_5.right_hand.index.curl == [0.0, 0.0, 0.0]
    assert pose_5.right_hand.middle.curl == [0.0, 0.0, 0.0]
    assert pose_5.right_hand.ring.curl == [0.0, 0.0, 0.0]
    assert pose_5.right_hand.pinky.curl == [0.0, 0.0, 0.0]
    assert pose_5.right_hand.thumb.spread > 0.3


def test_tokenize_text_compound_phrase():
    """Verify multi-word everyday phrases resolve directly to dedicated ISL gestures."""
    tokens = tokenize_text_to_isl("HELLO THANK YOU")
    assert len(tokens) == 2
    assert tokens[0]["pose_key"] == "HELLO"
    assert tokens[0]["type"] == "phrase"
    assert tokens[1]["pose_key"] == "THANK_YOU"
    assert tokens[1]["type"] == "phrase"


def test_tokenize_text_fingerspelling_fallback():
    """Verify unknown words fallback to smooth character-by-character fingerspelling."""
    tokens = tokenize_text_to_isl("CAT 123")
    # CAT: C, A, T -> 3 tokens; 123: 1, 2, 3 -> 3 tokens => total 6
    assert len(tokens) == 6
    expected_chars = ["C", "A", "T", "1", "2", "3"]
    for i, ch in enumerate(expected_chars):
        assert tokens[i]["pose_key"] == ch
        if ch in ["C", "A", "T"]:
            assert tokens[i]["type"] == "fingerspelling"


def test_api_sign_translate_endpoint():
    """Verify POST /api/sign/translate returns valid JSON sequence with continuous parameters."""
    response = client.post("/api/sign/translate", json={"text": "Namaskara 5"})
    assert response.status_code == 200
    data = response.json()
    assert data["input_text"] == "Namaskara 5"
    assert data["total_tokens"] == 2
    assert data["is_live_streamable"] is True
    assert data["tokens"][0]["pose_key"] == "NAMASKARA"
    assert data["tokens"][1]["pose_key"] == "5"
    assert "neutral_pose" in data


def test_api_sign_poses_endpoint():
    """Verify GET /api/sign/poses returns full dictionary of verified ISL poses."""
    response = client.get("/api/sign/poses")
    assert response.status_code == 200
    data = response.json()
    assert data["total_poses"] >= 35
    assert "A" in data["poses"]
    assert "1" in data["poses"]
    assert "NAMASKARA" in data["poses"]
    assert "neutral_pose" in data
