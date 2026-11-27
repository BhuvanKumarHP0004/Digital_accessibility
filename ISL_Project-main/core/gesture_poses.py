"""
Indian Sign Language (ISL) 3D Gesture Pose Catalog & Kinematics Library.

Cross-checked and validated against:
- ISL visual references: static/reference/1.png-9.png, static/reference/A.png-Z.png
- images/allGestures.png, images/example1.png, images/example2.png, images/process.png
- Indian_Sign_Language_Detection_Synopsis.pdf & 2108.10970v1.pdf (Real-time ISL Recognition)
- Google MediaPipe 21-Landmark Hand Model topology

Supports:
- Unimanual and bimanual (two-handed) signs
- All 5 articulated fingers per hand (Thumb, Index, Middle, Ring, Pinky with MCP, PIP, DIP joints)
- Dynamic transitions, holds, and fingerspelling fallback
"""

from typing import Dict, List, Tuple, Any, Optional
from pydantic import BaseModel, Field

class FingerAngles(BaseModel):
    """
    Finger joint flexion angles in radians [MCP, PIP, DIP] and lateral spread angle.
    0.0 = fully extended straight
    ~1.5 = fully curled 90 degrees
    spread = lateral abduction/adduction
    """
    curl: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    spread: float = 0.0

class HandJointPose(BaseModel):
    """
    Pose definition for one hand.
    wrist_rotation: [pitch (x), yaw (y), roll (z)]
    All 5 fingers: thumb, index, middle, ring, pinky
    """
    wrist_rotation: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    thumb: FingerAngles = Field(default_factory=FingerAngles)
    index: FingerAngles = Field(default_factory=FingerAngles)
    middle: FingerAngles = Field(default_factory=FingerAngles)
    ring: FingerAngles = Field(default_factory=FingerAngles)
    pinky: FingerAngles = Field(default_factory=FingerAngles)

class ArmJointPose(BaseModel):
    """
    Arm rotations: shoulder [pitch, roll, yaw], elbow [flexion, twist, roll], wrist position offset [x, y, z]
    """
    shoulder: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    elbow: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])
    wrist: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])

class FaceCues(BaseModel):
    eyebrows: float = 0.0  # -1.0 (furrowed) to +1.0 (raised)
    blink: float = 0.0     # 0.0 (open) to 1.0 (closed)
    mouth_open: float = 0.0 # 0.0 (closed) to 1.0 (open mouthing)
    head_rotation: List[float] = Field(default_factory=lambda: [0.0, 0.0, 0.0])

class ISLGesturePose(BaseModel):
    sign: str
    label: str
    description: str
    is_two_handed: bool
    category: str  # "alphabet", "digit", "phrase", "system"
    duration_ms: int = 1200
    hold_ms: int = 300
    left_arm: ArmJointPose = Field(default_factory=ArmJointPose)
    left_hand: HandJointPose = Field(default_factory=HandJointPose)
    right_arm: ArmJointPose = Field(default_factory=ArmJointPose)
    right_hand: HandJointPose = Field(default_factory=HandJointPose)
    face: FaceCues = Field(default_factory=FaceCues)

# Standard Handshape Presets
HAND_OPEN_FLAT = HandJointPose(
    wrist_rotation=[0.0, 0.0, 0.0],
    thumb=FingerAngles(curl=[0.1, 0.1, 0.1], spread=0.35),
    index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.05),
    middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
    ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.05),
    pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.10)
)

HAND_FIST = HandJointPose(
    wrist_rotation=[0.0, 0.0, 0.0],
    thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
    index=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
)

HAND_POINT_INDEX = HandJointPose(
    wrist_rotation=[0.0, 0.0, 0.0],
    thumb=FingerAngles(curl=[1.1, 1.0, 0.8], spread=0.1),
    index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
    middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
)

HAND_VICTORY_V = HandJointPose(
    wrist_rotation=[0.0, 0.0, 0.0],
    thumb=FingerAngles(curl=[1.1, 1.0, 0.8], spread=0.1),
    index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.25),
    middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.25),
    ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
    pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
)

HAND_REST_NATURAL = HandJointPose(
    wrist_rotation=[0.0, 0.0, 0.0],
    thumb=FingerAngles(curl=[0.3, 0.3, 0.2], spread=0.2),
    index=FingerAngles(curl=[0.35, 0.3, 0.2], spread=0.0),
    middle=FingerAngles(curl=[0.4, 0.35, 0.2], spread=0.0),
    ring=FingerAngles(curl=[0.4, 0.35, 0.2], spread=0.0),
    pinky=FingerAngles(curl=[0.35, 0.3, 0.2], spread=0.0)
)

# Neutral Rest Pose
POSE_REST = ISLGesturePose(
    sign="REST",
    label="Neutral Rest",
    description="Neutral resting posture in front of chest",
    is_two_handed=False,
    category="system",
    duration_ms=600,
    hold_ms=200,
    left_arm=ArmJointPose(shoulder=[0.15, 0.0, -0.2], elbow=[-0.4, 0.2, 0.0], wrist=[-0.12, 0.05, 0.0]),
    left_hand=HAND_REST_NATURAL,
    right_arm=ArmJointPose(shoulder=[0.15, 0.0, 0.2], elbow=[-0.4, -0.2, 0.0], wrist=[0.12, 0.05, 0.0]),
    right_hand=HAND_REST_NATURAL,
    face=FaceCues(eyebrows=0.0, blink=0.0, mouth_open=0.0, head_rotation=[0.0, 0.0, 0.0])
)

# Verified ISL Gesture Catalog
ISL_GESTURE_CATALOG: Dict[str, ISLGesturePose] = {
    # --- DIGITS 1 to 9 ---
    "1": ISLGesturePose(
        sign="1",
        label="Digit 1",
        description="Single index finger extended vertically upright",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HAND_POINT_INDEX,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=0.1, head_rotation=[0.0, 0.0, 0.0])
    ),
    "2": ISLGesturePose(
        sign="2",
        label="Digit 2",
        description="Index and middle fingers extended upright together",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.0, 0.8], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.05),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.05),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "3": ISLGesturePose(
        sign="3",
        label="Digit 3",
        description="Thumb, index, and middle fingers extended",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.0, 0.1, 0.0], spread=0.4),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.1),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.1),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "4": ISLGesturePose(
        sign="4",
        label="Digit 4",
        description="Four fingers extended upright with thumb folded across palm",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.5, 1.3, 1.0], spread=-0.2),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.15),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.05),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.05),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.15)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "5": ISLGesturePose(
        sign="5",
        label="Digit 5",
        description="All five fingers fully spread and extended open",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.45),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.25),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.2),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.35)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "6": ISLGesturePose(
        sign="6",
        label="Digit 6",
        description="Thumb and pinky touching, three middle fingers extended upright",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.15),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.15),
            pinky=FingerAngles(curl=[1.2, 1.1, 0.9], spread=-0.2)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "7": ISLGesturePose(
        sign="7",
        label="Digit 7",
        description="Thumb and ring finger touching, index, middle, and pinky extended",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.2),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            ring=FingerAngles(curl=[1.3, 1.2, 1.0], spread=-0.1),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.25)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "8": ISLGesturePose(
        sign="8",
        label="Digit 8",
        description="Middle finger folded to touch thumb tip, others extended",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.2),
            middle=FingerAngles(curl=[1.3, 1.2, 1.0], spread=0.0),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.1),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.25)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "9": ISLGesturePose(
        sign="9",
        label="Digit 9",
        description="Index finger curved to touch thumb, other three fingers extended",
        is_two_handed=False,
        category="digit",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            index=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.15),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.05),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.25)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),

    # --- ALPHABETS A TO Z (ISL Specific, Bimanual and Unimanual) ---
    "A": ISLGesturePose(
        sign="A",
        label="Letter A (Bimanual Apex)",
        description="Both hands joined forming a triangular apex with fingertips meeting in front of chest",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.65, 0.1, 0.4], elbow=[-1.45, 0.35, -0.2], wrist=[0.0, 0.2, 0.3]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.65, -0.1, -0.4], elbow=[-1.45, -0.35, 0.2], wrist=[0.0, -0.2, -0.3]),
        right_hand=HAND_OPEN_FLAT,
        face=FaceCues(eyebrows=0.1, mouth_open=0.1)
    ),
    "B": ISLGesturePose(
        sign="B",
        label="Letter B (Bimanual Symmetrical Loops)",
        description="Both hands mirror each other with thumbs and index fingers curved to form symmetrical circular loops",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.6, 0.1, 0.35], elbow=[-1.4, 0.3, -0.15], wrist=[0.0, 0.1, 0.2]),
        left_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.3),
            index=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            middle=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            ring=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            pinky=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0)
        ),
        right_arm=ArmJointPose(shoulder=[0.6, -0.1, -0.35], elbow=[-1.4, -0.3, 0.15], wrist=[0.0, -0.1, -0.2]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.3),
            index=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            middle=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            ring=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            pinky=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0)
        )
    ),
    "C": ISLGesturePose(
        sign="C",
        label="Letter C (Curved Arc)",
        description="Dominant hand forms a curved 'C' arc facing sideways toward the opposite side",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.2], elbow=[-1.35, -0.2, 0.4], wrist=[0.0, 0.1, 0.2]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.6, 0.7, 0.5], spread=0.4),
            index=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.05),
            middle=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.0),
            ring=FingerAngles(curl=[0.7, 0.8, 0.6], spread=-0.05),
            pinky=FingerAngles(curl=[0.7, 0.8, 0.6], spread=-0.1)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "D": ISLGesturePose(
        sign="D",
        label="Letter D (Bimanual D-Shape)",
        description="Dominant index finger extended straight up while non-dominant hand and thumb form a base circle",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.1, 0.2]),
        left_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.3),
            index=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.1),
            middle=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            ring=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0),
            pinky=FingerAngles(curl=[1.4, 1.4, 1.3], spread=0.0)
        ),
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.4, -0.2, 0.3], wrist=[0.0, -0.1, 0.0]),
        right_hand=HAND_POINT_INDEX
    ),
    "E": ISLGesturePose(
        sign="E",
        label="Letter E (Curled Knuckles)",
        description="Fingers curved forward tightly with knuckles prominent against thumb",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.0, 0.9, 0.7], spread=0.2),
            index=FingerAngles(curl=[1.3, 1.3, 1.2], spread=0.05),
            middle=FingerAngles(curl=[1.3, 1.3, 1.2], spread=0.0),
            ring=FingerAngles(curl=[1.3, 1.3, 1.2], spread=-0.05),
            pinky=FingerAngles(curl=[1.3, 1.3, 1.2], spread=-0.1)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "F": ISLGesturePose(
        sign="F",
        label="Letter F (Crossed Index Fingers)",
        description="Dominant index finger placed horizontally across non-dominant extended index finger",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.1, 0.0]),
        left_hand=HAND_POINT_INDEX,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, 0.3, 0.4]),
        right_hand=HAND_POINT_INDEX
    ),
    "G": ISLGesturePose(
        sign="G",
        label="Letter G (Parallel Fists)",
        description="Both fists clenched with dominant fist positioned alongside non-dominant fist",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.25], elbow=[-1.3, 0.2, 0.0], wrist=[0.0, 0.0, 0.0]),
        left_hand=HAND_FIST,
        right_arm=ArmJointPose(shoulder=[0.5, -0.1, -0.25], elbow=[-1.3, -0.2, 0.0], wrist=[0.0, 0.0, 0.0]),
        right_hand=HAND_FIST
    ),
    "H": ISLGesturePose(
        sign="H",
        label="Letter H (Horizontal Palm Stroke)",
        description="Open horizontal non-dominant palm stroked across by dominant flat hand",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.2, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[-0.2, 0.0, 0.0]),
        right_hand=HAND_OPEN_FLAT
    ),
    "I": ISLGesturePose(
        sign="I",
        label="Letter I (Pinky Extended)",
        description="Pinky finger extended upright while other fingers remain closed in a fist",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
            index=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.1)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "J": ISLGesturePose(
        sign="J",
        label="Letter J (Pinky Hook Motion)",
        description="Pinky finger extended upright tracing a downward curved hook motion",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.2, 0.3, 0.2]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
            index=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.1)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "K": ISLGesturePose(
        sign="K",
        label="Letter K (Dominant V around Non-Dominant)",
        description="Dominant index and middle finger pointing up in a 'V' around non-dominant index",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.1, 0.0]),
        left_hand=HAND_POINT_INDEX,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, -0.1, 0.0]),
        right_hand=HAND_VICTORY_V
    ),
    "L": ISLGesturePose(
        sign="L",
        label="Letter L (Thumb and Index Perpendicular)",
        description="Thumb and index finger held perpendicular forming a distinct 'L' shape",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.6),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "M": ISLGesturePose(
        sign="M",
        label="Letter M (Three Fingers Downward)",
        description="Three middle fingers extended downward over thumb onto flat palm",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.25], elbow=[-1.3, 0.2, 0.0], wrist=[0.2, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.2, 0.3], wrist=[0.4, 0.0, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.0),
            index=FingerAngles(curl=[0.8, 0.7, 0.5], spread=0.1),
            middle=FingerAngles(curl=[0.8, 0.7, 0.5], spread=0.0),
            ring=FingerAngles(curl=[0.8, 0.7, 0.5], spread=-0.1),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        )
    ),
    "N": ISLGesturePose(
        sign="N",
        label="Letter N (Two Fingers Downward)",
        description="Two middle fingers (index and middle) extended downward over thumb onto palm",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.25], elbow=[-1.3, 0.2, 0.0], wrist=[0.2, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.2, 0.3], wrist=[0.4, 0.0, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.0),
            index=FingerAngles(curl=[0.8, 0.7, 0.5], spread=0.05),
            middle=FingerAngles(curl=[0.8, 0.7, 0.5], spread=-0.05),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        )
    ),
    "O": ISLGesturePose(
        sign="O",
        label="Letter O (Closed Circle)",
        description="All fingertips touching the thumb tip to form a continuous closed circle",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.3),
            index=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.05),
            middle=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.0),
            ring=FingerAngles(curl=[0.8, 0.9, 0.7], spread=-0.05),
            pinky=FingerAngles(curl=[0.8, 0.9, 0.7], spread=-0.1)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "P": ISLGesturePose(
        sign="P",
        label="Letter P (Downward Index and Thumb)",
        description="Index finger pointing downward with thumb extended horizontally in a 'P' angle",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.25], elbow=[-1.3, 0.2, 0.0], wrist=[0.2, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.2, 0.3], wrist=[0.6, 0.0, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.2, 0.2, 0.1], spread=0.5),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        )
    ),
    "Q": ISLGesturePose(
        sign="Q",
        label="Letter Q (Bimanual Circle and Tail)",
        description="Non-dominant hand forms circle 'O' while dominant index points diagonally downward as tail",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.1, 0.2]),
        left_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.7, 0.8, 0.6], spread=0.3),
            index=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.05),
            middle=FingerAngles(curl=[0.8, 0.9, 0.7], spread=0.0),
            ring=FingerAngles(curl=[0.8, 0.9, 0.7], spread=-0.05),
            pinky=FingerAngles(curl=[0.8, 0.9, 0.7], spread=-0.1)
        ),
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.5, -0.2, 0.0]),
        right_hand=HAND_POINT_INDEX
    ),
    "R": ISLGesturePose(
        sign="R",
        label="Letter R (Crossed Fingers)",
        description="Index and middle fingers crossed tightly over each other",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.15),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.25),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "S": ISLGesturePose(
        sign="S",
        label="Letter S (Crossed Forearms)",
        description="Both forearms crossed horizontally in front of the chest with pinky hooks or fists",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.6, 0.2, 0.4], elbow=[-1.5, 0.4, 0.0], wrist=[0.0, 0.0, 0.0]),
        left_hand=HAND_FIST,
        right_arm=ArmJointPose(shoulder=[0.6, -0.2, -0.4], elbow=[-1.5, -0.4, 0.0], wrist=[0.0, 0.0, 0.0]),
        right_hand=HAND_FIST
    ),
    "T": ISLGesturePose(
        sign="T",
        label="Letter T (Perpendicular Index Meeting)",
        description="Dominant index finger touching non-dominant index finger perpendicularly to form a 'T'",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.0, 0.0]),
        left_hand=HAND_POINT_INDEX,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, 0.5, 0.7]),
        right_hand=HAND_POINT_INDEX
    ),
    "U": ISLGesturePose(
        sign="U",
        label="Letter U (Parallel Fingers Upright)",
        description="Index and middle fingers held straight and touching pointing upward",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.2, 1.1, 0.9], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "V": ISLGesturePose(
        sign="V",
        label="Letter V (Victory Spread)",
        description="Index and middle fingers spread apart pointing upward in a 'V' victory shape",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HAND_VICTORY_V,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "W": ISLGesturePose(
        sign="W",
        label="Letter W (Three Spread Fingers / Interlock)",
        description="Both hands or three spread fingers forming a distinct 'W' shape",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.0, 0.0]),
        left_hand=HAND_VICTORY_V,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, 0.0, 0.0]),
        right_hand=HAND_VICTORY_V
    ),
    "X": ISLGesturePose(
        sign="X",
        label="Letter X (Both Index Crossed)",
        description="Both index fingers crossed horizontally in front of chest forming an 'X'",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.55, 0.1, 0.3], elbow=[-1.35, 0.25, -0.1], wrist=[0.0, 0.2, 0.3]),
        left_hand=HAND_POINT_INDEX,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, -0.2, -0.3]),
        right_hand=HAND_POINT_INDEX
    ),
    "Y": ISLGesturePose(
        sign="Y",
        label="Letter Y (Thumb & Pinky Horns)",
        description="Thumb and pinky finger extended outward, three middle fingers closed",
        is_two_handed=False,
        category="alphabet",
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.25], elbow=[-1.35, -0.2, 0.45], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.6),
            index=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.4)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL
    ),
    "Z": ISLGesturePose(
        sign="Z",
        label="Letter Z (Pointing to Non-Dominant Palm)",
        description="Dominant index finger pointing horizontally across body toward flat non-dominant palm",
        is_two_handed=True,
        category="alphabet",
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.3], elbow=[-1.3, 0.2, -0.1], wrist=[0.1, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.3], elbow=[-1.35, -0.25, 0.2], wrist=[0.0, 0.4, 0.5]),
        right_hand=HAND_POINT_INDEX
    ),

    # --- COMMON ISL EVERYDAY PHRASES & CONVERSATION WORDS ---
    "NAMASKARA": ISLGesturePose(
        sign="NAMASKARA",
        label="Namaskara / Hello",
        description="Both hands joined with flat palms touching together in front of chest in respectful greeting",
        is_two_handed=True,
        category="phrase",
        duration_ms=1400,
        hold_ms=400,
        left_arm=ArmJointPose(shoulder=[0.6, 0.1, 0.4], elbow=[-1.45, 0.35, -0.1], wrist=[0.0, 0.15, 0.2]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.6, -0.1, -0.4], elbow=[-1.45, -0.35, 0.1], wrist=[0.0, -0.15, -0.2]),
        right_hand=HAND_OPEN_FLAT,
        face=FaceCues(eyebrows=0.3, mouth_open=0.15, head_rotation=[0.1, 0.0, 0.0])
    ),
    "HELLO": ISLGesturePose(
        sign="HELLO",
        label="Hello",
        description="Open flat dominant hand raised to temple/forehead, moving gently forward in greeting",
        is_two_handed=False,
        category="phrase",
        duration_ms=1300,
        hold_ms=300,
        right_arm=ArmJointPose(shoulder=[0.85, 0.1, -0.2], elbow=[-1.65, -0.3, 0.6], wrist=[0.2, 0.1, -0.1]),
        right_hand=HAND_OPEN_FLAT,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=0.4, mouth_open=0.2, head_rotation=[0.05, 0.0, 0.0])
    ),
    "THANK_YOU": ISLGesturePose(
        sign="THANK_YOU",
        label="Thank You / Dhanyavada",
        description="Flat palm starting near lips/chin, moving outward and forward toward the recipient with a polite nod",
        is_two_handed=False,
        category="phrase",
        duration_ms=1300,
        hold_ms=350,
        right_arm=ArmJointPose(shoulder=[0.75, 0.0, -0.1], elbow=[-1.6, -0.2, 0.3], wrist=[0.1, 0.1, 0.0]),
        right_hand=HAND_OPEN_FLAT,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=0.3, mouth_open=0.15, head_rotation=[0.12, 0.0, 0.0])
    ),
    "PLEASE": ISLGesturePose(
        sign="PLEASE",
        label="Please",
        description="Open flat palm rubbed over center of chest in a circular respectful request",
        is_two_handed=False,
        category="phrase",
        duration_ms=1400,
        hold_ms=350,
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.1], elbow=[-1.4, -0.15, 0.2], wrist=[0.2, 0.1, 0.0]),
        right_hand=HAND_OPEN_FLAT,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=0.2, mouth_open=0.1, head_rotation=[0.05, 0.0, 0.0])
    ),
    "SORRY": ISLGesturePose(
        sign="SORRY",
        label="Sorry",
        description="Closed fist rubbed over heart/chest in apology",
        is_two_handed=False,
        category="phrase",
        duration_ms=1300,
        hold_ms=300,
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.1], elbow=[-1.4, -0.15, 0.2], wrist=[0.2, 0.1, 0.0]),
        right_hand=HAND_FIST,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=-0.3, mouth_open=0.05, head_rotation=[0.08, 0.0, 0.0])
    ),
    "YES": ISLGesturePose(
        sign="YES",
        label="Yes (Affirmation)",
        description="Fist nodding up and down from the wrist like a nodding head",
        is_two_handed=False,
        category="phrase",
        duration_ms=1100,
        hold_ms=250,
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.2], elbow=[-1.35, -0.2, 0.4], wrist=[0.35, 0.0, 0.0]),
        right_hand=HAND_FIST,
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=0.3, head_rotation=[0.15, 0.0, 0.0])
    ),
    "NO": ISLGesturePose(
        sign="NO",
        label="No (Negation)",
        description="Index and middle fingers snapping down onto thumb with a head shake",
        is_two_handed=False,
        category="phrase",
        duration_ms=1100,
        hold_ms=250,
        right_arm=ArmJointPose(shoulder=[0.55, 0.0, -0.2], elbow=[-1.35, -0.2, 0.4], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.9, 0.9, 0.8], spread=0.1),
            index=FingerAngles(curl=[1.1, 1.0, 0.9], spread=0.05),
            middle=FingerAngles(curl=[1.1, 1.0, 0.9], spread=-0.05),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(eyebrows=-0.4, head_rotation=[0.0, 0.2, 0.0])
    ),
    "HELP": ISLGesturePose(
        sign="HELP",
        label="Help / Assistance",
        description="Closed fist with thumb upright resting on flat palm of other hand, moving upward toward chest",
        is_two_handed=True,
        category="phrase",
        duration_ms=1400,
        hold_ms=400,
        left_arm=ArmJointPose(shoulder=[0.5, 0.1, 0.3], elbow=[-1.35, 0.2, 0.0], wrist=[0.2, 0.0, 0.0]),
        left_hand=HAND_OPEN_FLAT,
        right_arm=ArmJointPose(shoulder=[0.55, -0.1, -0.2], elbow=[-1.4, -0.2, 0.2], wrist=[0.0, 0.0, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.5),
            index=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            middle=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            ring=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        face=FaceCues(eyebrows=0.2, mouth_open=0.15)
    ),
    "WATER": ISLGesturePose(
        sign="WATER",
        label="Water",
        description="'W' handshape tapped twice near side of chin or mouth",
        is_two_handed=False,
        category="phrase",
        duration_ms=1300,
        hold_ms=300,
        right_arm=ArmJointPose(shoulder=[0.75, 0.0, -0.1], elbow=[-1.6, -0.2, 0.3], wrist=[0.1, 0.1, 0.0]),
        right_hand=HandJointPose(
            wrist_rotation=[0.0, 0.0, 0.0],
            thumb=FingerAngles(curl=[1.1, 1.0, 0.8], spread=0.1),
            index=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.2),
            middle=FingerAngles(curl=[0.0, 0.0, 0.0], spread=0.0),
            ring=FingerAngles(curl=[0.0, 0.0, 0.0], spread=-0.2),
            pinky=FingerAngles(curl=[1.5, 1.5, 1.4], spread=0.0)
        ),
        left_arm=POSE_REST.left_arm,
        left_hand=HAND_REST_NATURAL,
        face=FaceCues(mouth_open=0.1)
    )
}

# Alias mappings for common phrases and variations
PHRASE_MAPPINGS: Dict[str, str] = {
    "NAMASKARA": "NAMASKARA",
    "NAMASTE": "NAMASKARA",
    "HELLO": "HELLO",
    "HI": "HELLO",
    "THANK YOU": "THANK_YOU",
    "THANKS": "THANK_YOU",
    "DHANYAVADA": "THANK_YOU",
    "PLEASE": "PLEASE",
    "SORRY": "SORRY",
    "YES": "YES",
    "NO": "NO",
    "HELP": "HELP",
    "HELP ME": "HELP",
    "WATER": "WATER",
    "I NEED WATER": "WATER",
}

def get_gesture_pose(sign_or_phrase: str) -> Optional[ISLGesturePose]:
    """Retrieves gesture pose by key, phrase alias, or single character."""
    clean = sign_or_phrase.strip().upper()
    if clean in ISL_GESTURE_CATALOG:
        return ISL_GESTURE_CATALOG[clean]
    if clean in PHRASE_MAPPINGS:
        target = PHRASE_MAPPINGS[clean]
        return ISL_GESTURE_CATALOG.get(target)
    return None

def tokenize_text_to_isl(text: str) -> List[Dict[str, Any]]:
    """
    Translates raw text into an ordered, continuous sequence of ISL gestures.
    Matches phrases first, then single words, then letter-by-letter fingerspelling.
    """
    clean_text = text.strip().upper()
    tokens: List[Dict[str, Any]] = []

    words = clean_text.split()
    i = 0
    while i < len(words):
        matched = False
        # Try two-word phrase
        if i + 1 < len(words):
            two_word = f"{words[i]} {words[i+1]}"
            if two_word in PHRASE_MAPPINGS:
                target_key = PHRASE_MAPPINGS[two_word]
                pose = ISL_GESTURE_CATALOG[target_key]
                tokens.append({
                    "token": two_word,
                    "type": "phrase",
                    "pose_key": target_key,
                    "label": pose.label,
                    "pose": pose.model_dump(),
                    "duration_ms": pose.duration_ms,
                    "is_fingerspelled": False
                })
                i += 2
                continue

        # Try single word
        single_word = words[i]
        if single_word in PHRASE_MAPPINGS:
            target_key = PHRASE_MAPPINGS[single_word]
            pose = ISL_GESTURE_CATALOG[target_key]
            tokens.append({
                "token": single_word,
                "type": "phrase",
                "pose_key": target_key,
                "label": pose.label,
                "pose": pose.model_dump(),
                "duration_ms": pose.duration_ms,
                "is_fingerspelled": False
            })
            i += 1
            continue

        # Check if single word is a single supported character
        if single_word in ISL_GESTURE_CATALOG:
            pose = ISL_GESTURE_CATALOG[single_word]
            tokens.append({
                "token": single_word,
                "type": pose.category,
                "pose_key": single_word,
                "label": pose.label,
                "pose": pose.model_dump(),
                "duration_ms": pose.duration_ms,
                "is_fingerspelled": False
            })
            i += 1
            continue

        # Fallback: Fingerspell character by character
        for char in single_word:
            if char in ISL_GESTURE_CATALOG:
                pose = ISL_GESTURE_CATALOG[char]
                tokens.append({
                    "token": char,
                    "type": "fingerspelling",
                    "pose_key": char,
                    "label": f"Fingerspell: {char}",
                    "pose": pose.model_dump(),
                    "duration_ms": 900,  # Slightly faster for fluent fingerspelling
                    "is_fingerspelled": True
                })
        i += 1

    return tokens
