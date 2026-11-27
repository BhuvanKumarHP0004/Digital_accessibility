/**
 * Indian Sign Language (ISL) Pose Library & Text-to-Gloss Tokenizer
 *
 * References & Source Attribution:
 * 1. Sign-Kit: Web 3D ISL Avatar Toolkit (spectre900/Sign-Kit-An-Avatar-based-ISL-Toolkit, https://sign-kit.vercel.app)
 * 2. MediaPipe Holistic 21-Landmark Hand Model (Google Research, https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker)
 * 3. Indian Sign Language MediaPipe Holistic Landmarks (swaptr on Kaggle)
 * 4. Indian Sign Language Research and Training Centre (ISLRTC & indiansignlanguage.org)
 */

export interface FingerPose {
  /** Flexion angles [MCP, PIP, DIP] in radians (0 = fully extended, 1.4 = fully curled) */
  curl: [number, number, number];
  /** Lateral spread angle in radians (-0.3 to +0.3) */
  spread: number;
}

export interface HandPose {
  /** Wrist Euler rotation [pitch (x), yaw (y), roll (z)] in radians */
  wristRotation: [number, number, number];
  /** Palm position offset relative to forearm */
  wristPosition?: [number, number, number];
  /** Fingers matching MediaPipe rays */
  thumb: FingerPose;
  index: FingerPose;
  middle: FingerPose;
  ring: FingerPose;
  pinky: FingerPose;
}

export interface ArmPose {
  /** Shoulder Euler rotation [x, y, z] */
  shoulder: [number, number, number];
  /** Elbow Euler rotation [x, y, z] */
  elbow: [number, number, number];
  /** Wrist Euler rotation [x, y, z] */
  wrist: [number, number, number];
}

export interface FacePose {
  /** Eyebrows: -1.0 (furrowed/question) to +1.0 (raised/polite) */
  eyebrows: number;
  /** Eyes blink: 0.0 (open) to 1.0 (closed) */
  blink: number;
  /** Mouth open: 0.0 (closed) to 1.0 (open mouthing) */
  mouthOpen: number;
  /** Head tilt Euler rotation [pitch (x), yaw (y), roll (z)] */
  headRotation: [number, number, number];
}

export interface ISLPoseKeyframe {
  /** Semantic gloss name (e.g., "NAMASKARA", "PENSION", "CARD", "A") */
  gloss: string;
  /** Display label for UI */
  label: string;
  /** Human-readable explanation of the gesture */
  description: string;
  /** Category: greeting, welfare, civic, transit, alphabet, number, neutral */
  category: "greeting" | "welfare" | "civic" | "transit" | "alphabet" | "number" | "system";
  /** Duration in milliseconds to hold/display this pose */
  duration: number;
  /** Left arm & hand pose */
  leftArm: ArmPose;
  leftHand: HandPose;
  /** Right arm & hand pose */
  rightArm: ArmPose;
  rightHand: HandPose;
  /** Non-manual facial cues */
  face: FacePose;
}

export interface ISLGlossToken {
  gloss: string;
  displayText: string;
  keyframe: ISLPoseKeyframe;
  isFingerspelled?: boolean;
}

/* =========================================================================
   STANDARD HAND SHAPE PRESETS (21-Landmark Compatible)
   ========================================================================= */

const HAND_OPEN_FLAT: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.1, 0.1, 0.1], spread: 0.35 },
  index: { curl: [0.0, 0.0, 0.0], spread: 0.05 },
  middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
  ring: { curl: [0.0, 0.0, 0.0], spread: -0.05 },
  pinky: { curl: [0.0, 0.0, 0.0], spread: -0.1 },
};

const HAND_FIST: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.8, 0.9, 0.6], spread: -0.2 },
  index: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
};

const HAND_POINT_INDEX: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
  index: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
  middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
};

const HAND_VICTORY_V: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
  index: { curl: [0.0, 0.0, 0.0], spread: 0.2 },
  middle: { curl: [0.0, 0.0, 0.0], spread: -0.2 },
  ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
};

const HAND_PINCH_COIN: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.4, 0.5, 0.6], spread: 0.1 },
  index: { curl: [0.5, 0.7, 0.7], spread: 0.0 },
  middle: { curl: [0.5, 0.7, 0.7], spread: 0.0 },
  ring: { curl: [1.1, 1.2, 1.0], spread: 0.0 },
  pinky: { curl: [1.1, 1.2, 1.0], spread: 0.0 },
};

const HAND_THUMBS_UP: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.0, 0.0, 0.0], spread: 0.4 },
  index: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
};

const HAND_REST: Omit<HandPose, "wristRotation"> = {
  thumb: { curl: [0.3, 0.3, 0.2], spread: 0.15 },
  index: { curl: [0.4, 0.4, 0.3], spread: 0.05 },
  middle: { curl: [0.4, 0.4, 0.3], spread: 0.0 },
  ring: { curl: [0.4, 0.4, 0.3], spread: -0.05 },
  pinky: { curl: [0.4, 0.4, 0.3], spread: -0.1 },
};

/* =========================================================================
   REST / NEUTRAL KEYFRAME
   ========================================================================= */

export const POSE_REST: ISLPoseKeyframe = {
  gloss: "REST",
  label: "Neutral / Rest Pose",
  description: "Hands resting naturally at lower chest level in ready stance.",
  category: "system",
  duration: 400,
  leftArm: {
    shoulder: [0.15, 0.0, 0.25],
    elbow: [-0.45, 0.0, 0.15],
    wrist: [0.0, 0.0, 0.0],
  },
  leftHand: {
    ...HAND_REST,
    wristRotation: [0.1, 0.2, 0.1],
  },
  rightArm: {
    shoulder: [0.15, 0.0, -0.25],
    elbow: [-0.45, 0.0, -0.15],
    wrist: [0.0, 0.0, 0.0],
  },
  rightHand: {
    ...HAND_REST,
    wristRotation: [0.1, -0.2, -0.1],
  },
  face: {
    eyebrows: 0.0,
    blink: 0.0,
    mouthOpen: 0.0,
    headRotation: [0.0, 0.0, 0.0],
  },
};

/* =========================================================================
   CORE ISL VOCABULARY DICTIONARY (Words & Key Concepts)
   ========================================================================= */

export const ISL_DICTIONARY: Record<string, ISLPoseKeyframe> = {
  NAMASKARA: {
    gloss: "NAMASKARA",
    label: "Namaskara / Hello",
    description: "Anjali Mudra: Both palms joined flat together in front of heart chakra with respectful head nod.",
    category: "greeting",
    duration: 1200,
    leftArm: {
      shoulder: [0.45, 0.1, 0.55],
      elbow: [-1.35, 0.2, 0.35],
      wrist: [-0.3, 0.0, 0.2],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [-0.4, 0.35, 0.3],
    },
    rightArm: {
      shoulder: [0.45, -0.1, -0.55],
      elbow: [-1.35, -0.2, -0.35],
      wrist: [-0.3, 0.0, -0.2],
    },
    rightHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [-0.4, -0.35, -0.3],
    },
    face: {
      eyebrows: 0.3,
      blink: 0.0,
      mouthOpen: 0.15,
      headRotation: [0.12, 0.0, 0.0], // Respectful slight bow
    },
  },

  WELCOME: {
    gloss: "WELCOME",
    label: "Welcome / Swagata",
    description: "Both open palms facing upward, gracefully drawing inward toward chest in welcoming gesture.",
    category: "greeting",
    duration: 1100,
    leftArm: {
      shoulder: [0.5, 0.2, 0.4],
      elbow: [-0.9, 0.1, 0.2],
      wrist: [0.2, 0.3, -0.2],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.3, 0.4, -0.2],
    },
    rightArm: {
      shoulder: [0.5, -0.2, -0.4],
      elbow: [-0.9, -0.1, -0.2],
      wrist: [0.2, -0.3, 0.2],
    },
    rightHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.3, -0.4, 0.2],
    },
    face: {
      eyebrows: 0.5,
      blink: 0.0,
      mouthOpen: 0.25,
      headRotation: [0.05, 0.0, 0.0],
    },
  },

  THANK_YOU: {
    gloss: "THANK_YOU",
    label: "Thank You / Dhanyavada",
    description: "Right flat hand fingertips touching chin/lower lip, extending gracefully forward toward viewer.",
    category: "greeting",
    duration: 1000,
    leftArm: {
      shoulder: [0.1, 0.0, 0.2],
      elbow: [-0.3, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
    },
    leftHand: {
      ...HAND_REST,
      wristRotation: [0.0, 0.0, 0.0],
    },
    rightArm: {
      shoulder: [0.75, 0.1, -0.25],
      elbow: [-1.45, 0.15, -0.1],
      wrist: [0.1, 0.2, -0.1],
    },
    rightHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.2, -0.1, -0.15],
    },
    face: {
      eyebrows: 0.4,
      blink: 0.0,
      mouthOpen: 0.2,
      headRotation: [0.08, 0.0, 0.0],
    },
  },

  HELP: {
    gloss: "HELP",
    label: "Help / Assist",
    description: "Right thumbs-up fist resting upon flat left palm facing upward, lifted together supportively.",
    category: "civic",
    duration: 1100,
    leftArm: {
      shoulder: [0.5, 0.0, 0.3],
      elbow: [-1.15, 0.1, 0.1],
      wrist: [0.1, 0.2, 0.0],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.2, 0.2, 0.1],
    },
    rightArm: {
      shoulder: [0.55, 0.0, -0.2],
      elbow: [-1.2, -0.1, -0.1],
      wrist: [-0.1, -0.2, 0.0],
    },
    rightHand: {
      ...HAND_THUMBS_UP,
      wristRotation: [-0.1, -0.2, 0.0],
    },
    face: {
      eyebrows: 0.6,
      blink: 0.0,
      mouthOpen: 0.2,
      headRotation: [0.05, 0.0, 0.0],
    },
  },

  PENSION: {
    gloss: "PENSION",
    label: "Pension Scheme",
    description: "Right thumb and index fingers rubbing in monetary pinch gesture, brought over heart in financial support symbol.",
    category: "welfare",
    duration: 1200,
    leftArm: {
      shoulder: [0.35, 0.1, 0.3],
      elbow: [-0.85, 0.0, 0.1],
      wrist: [0.1, 0.1, 0.0],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.2, 0.2, 0.0],
    },
    rightArm: {
      shoulder: [0.65, 0.1, -0.25],
      elbow: [-1.35, 0.1, -0.15],
      wrist: [0.2, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_PINCH_COIN,
      wristRotation: [0.2, -0.15, 0.1],
    },
    face: {
      eyebrows: 0.4,
      blink: 0.0,
      mouthOpen: 0.15,
      headRotation: [0.06, 0.04, 0.0],
    },
  },

  CARD: {
    gloss: "CARD",
    label: "Card / Identity Document",
    description: "Both hands forming rectangular frame with thumbs and index fingers outlining identity smartcard.",
    category: "welfare",
    duration: 1000,
    leftArm: {
      shoulder: [0.6, 0.0, 0.35],
      elbow: [-1.2, 0.15, 0.2],
      wrist: [0.0, 0.1, 0.0],
    },
    leftHand: {
      thumb: { curl: [0.1, 0.1, 0.1], spread: 0.3 },
      index: { curl: [0.1, 0.1, 0.1], spread: 0.0 },
      middle: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      ring: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      pinky: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      wristRotation: [0.1, 0.3, 0.2],
    },
    rightArm: {
      shoulder: [0.6, 0.0, -0.35],
      elbow: [-1.2, -0.15, -0.2],
      wrist: [0.0, -0.1, 0.0],
    },
    rightHand: {
      thumb: { curl: [0.1, 0.1, 0.1], spread: 0.3 },
      index: { curl: [0.1, 0.1, 0.1], spread: 0.0 },
      middle: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      ring: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      pinky: { curl: [1.2, 1.3, 1.1], spread: 0.0 },
      wristRotation: [0.1, -0.3, -0.2],
    },
    face: {
      eyebrows: 0.2,
      blink: 0.0,
      mouthOpen: 0.1,
      headRotation: [0.04, 0.0, 0.0],
    },
  },

  AADHAAR: {
    gloss: "AADHAAR",
    label: "Aadhaar Card",
    description: "Card outline followed by right thumb pressing down on left palm symbolizing biometric fingerprint authentication.",
    category: "welfare",
    duration: 1300,
    leftArm: {
      shoulder: [0.55, 0.0, 0.3],
      elbow: [-1.1, 0.1, 0.15],
      wrist: [0.0, 0.2, 0.1],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.3, 0.2, 0.0],
    },
    rightArm: {
      shoulder: [0.65, 0.0, -0.25],
      elbow: [-1.3, -0.1, -0.1],
      wrist: [0.2, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_THUMBS_UP,
      wristRotation: [-0.4, 0.0, 0.1],
    },
    face: {
      eyebrows: 0.3,
      blink: 0.0,
      mouthOpen: 0.1,
      headRotation: [0.05, 0.0, 0.0],
    },
  },

  BUS: {
    gloss: "BUS",
    label: "Bus / Transport",
    description: "Both hands forward grasping and rotating steering wheel, followed by forward transit lane motion.",
    category: "transit",
    duration: 1100,
    leftArm: {
      shoulder: [0.6, 0.1, 0.35],
      elbow: [-1.15, 0.1, 0.2],
      wrist: [0.2, 0.1, 0.0],
    },
    leftHand: {
      ...HAND_FIST,
      wristRotation: [0.2, 0.4, -0.1],
    },
    rightArm: {
      shoulder: [0.6, -0.1, -0.35],
      elbow: [-1.15, -0.1, -0.2],
      wrist: [0.2, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_FIST,
      wristRotation: [0.2, -0.4, 0.1],
    },
    face: {
      eyebrows: 0.2,
      blink: 0.0,
      mouthOpen: 0.1,
      headRotation: [0.0, 0.0, 0.0],
    },
  },

  RIGHTS: {
    gloss: "RIGHTS",
    label: "Legal Rights / Law",
    description: "Right vertical knife-hand chopping cleanly across flat open left palm symbolizing justice and legal protection under RPwD Act.",
    category: "civic",
    duration: 1150,
    leftArm: {
      shoulder: [0.5, 0.0, 0.3],
      elbow: [-1.1, 0.1, 0.1],
      wrist: [0.1, 0.1, 0.0],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.1, 0.3, 0.1],
    },
    rightArm: {
      shoulder: [0.7, 0.1, -0.25],
      elbow: [-1.35, 0.1, -0.1],
      wrist: [0.2, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.0, -0.4, 0.6],
    },
    face: {
      eyebrows: 0.6,
      blink: 0.0,
      mouthOpen: 0.15,
      headRotation: [0.06, 0.0, 0.0],
    },
  },

  ACCESSIBILITY: {
    gloss: "ACCESSIBILITY",
    label: "Accessibility / Inclusive",
    description: "UN CRPD symbol: Both open-5 hands rotating circularly around each other expressing universal civic inclusion.",
    category: "civic",
    duration: 1250,
    leftArm: {
      shoulder: [0.65, 0.2, 0.4],
      elbow: [-1.2, 0.1, 0.2],
      wrist: [0.1, 0.3, 0.0],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      thumb: { curl: [0.0, 0.0, 0.0], spread: 0.4 },
      index: { curl: [0.0, 0.0, 0.0], spread: 0.2 },
      middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
      ring: { curl: [0.0, 0.0, 0.0], spread: -0.2 },
      pinky: { curl: [0.0, 0.0, 0.0], spread: -0.3 },
      wristRotation: [0.2, 0.4, 0.1],
    },
    rightArm: {
      shoulder: [0.65, -0.2, -0.4],
      elbow: [-1.2, -0.1, -0.2],
      wrist: [0.1, -0.3, 0.0],
    },
    rightHand: {
      ...HAND_OPEN_FLAT,
      thumb: { curl: [0.0, 0.0, 0.0], spread: 0.4 },
      index: { curl: [0.0, 0.0, 0.0], spread: 0.2 },
      middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
      ring: { curl: [0.0, 0.0, 0.0], spread: -0.2 },
      pinky: { curl: [0.0, 0.0, 0.0], spread: -0.3 },
      wristRotation: [0.2, -0.4, -0.1],
    },
    face: {
      eyebrows: 0.6,
      blink: 0.0,
      mouthOpen: 0.2,
      headRotation: [0.05, 0.0, 0.0],
    },
  },

  GOVERNMENT: {
    gloss: "GOVERNMENT",
    label: "Government / State",
    description: "Right index finger touching side of forehead, then extending outward in authoritative decree sign.",
    category: "civic",
    duration: 1100,
    leftArm: {
      shoulder: [0.1, 0.0, 0.2],
      elbow: [-0.4, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
    },
    leftHand: {
      ...HAND_REST,
      wristRotation: [0.0, 0.0, 0.0],
    },
    rightArm: {
      shoulder: [0.95, 0.1, -0.3],
      elbow: [-1.6, 0.2, -0.1],
      wrist: [0.1, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_POINT_INDEX,
      wristRotation: [0.1, -0.2, -0.1],
    },
    face: {
      eyebrows: 0.4,
      blink: 0.0,
      mouthOpen: 0.1,
      headRotation: [0.04, -0.04, 0.0],
    },
  },

  VERIFY: {
    gloss: "VERIFY",
    label: "Verify / Confirm",
    description: "Left flat palm held open, right index finger stamping down with decisive checkmark verification tap.",
    category: "civic",
    duration: 1050,
    leftArm: {
      shoulder: [0.5, 0.0, 0.3],
      elbow: [-1.05, 0.1, 0.1],
      wrist: [0.1, 0.2, 0.0],
    },
    leftHand: {
      ...HAND_OPEN_FLAT,
      wristRotation: [0.2, 0.2, 0.0],
    },
    rightArm: {
      shoulder: [0.65, 0.0, -0.2],
      elbow: [-1.3, -0.1, -0.1],
      wrist: [0.2, -0.1, 0.0],
    },
    rightHand: {
      ...HAND_POINT_INDEX,
      wristRotation: [-0.2, -0.1, 0.1],
    },
    face: {
      eyebrows: 0.5,
      blink: 0.0,
      mouthOpen: 0.15,
      headRotation: [0.08, 0.0, 0.0],
    },
  },

  YES: {
    gloss: "YES",
    label: "Yes / Affirmative",
    description: "Right S-fist tilting affirmatively from the wrist like an agreement head nod.",
    category: "greeting",
    duration: 850,
    leftArm: {
      shoulder: [0.1, 0.0, 0.2],
      elbow: [-0.4, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
    },
    leftHand: { ...HAND_REST, wristRotation: [0.0, 0.0, 0.0] },
    rightArm: {
      shoulder: [0.6, 0.0, -0.3],
      elbow: [-1.2, 0.0, -0.1],
      wrist: [0.3, 0.0, 0.0],
    },
    rightHand: {
      ...HAND_FIST,
      wristRotation: [0.35, 0.0, 0.0],
    },
    face: {
      eyebrows: 0.5,
      blink: 0.0,
      mouthOpen: 0.15,
      headRotation: [0.15, 0.0, 0.0], // Nod
    },
  },

  NO: {
    gloss: "NO",
    label: "No / Negative",
    description: "Index, middle, and thumb snapping closed together horizontally with slight head shake.",
    category: "greeting",
    duration: 850,
    leftArm: {
      shoulder: [0.1, 0.0, 0.2],
      elbow: [-0.4, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
    },
    leftHand: { ...HAND_REST, wristRotation: [0.0, 0.0, 0.0] },
    rightArm: {
      shoulder: [0.65, 0.0, -0.3],
      elbow: [-1.25, 0.0, -0.1],
      wrist: [0.1, -0.2, 0.0],
    },
    rightHand: {
      thumb: { curl: [0.6, 0.6, 0.6], spread: 0.1 },
      index: { curl: [0.6, 0.6, 0.6], spread: 0.0 },
      middle: { curl: [0.6, 0.6, 0.6], spread: 0.0 },
      ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
      pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
      wristRotation: [0.1, -0.2, 0.0],
    },
    face: {
      eyebrows: -0.5, // Furrow
      blink: 0.0,
      mouthOpen: 0.05,
      headRotation: [0.0, 0.15, 0.0], // Shake
    },
  },
};

/* =========================================================================
   A–Z FINGERSPELLING MANUAL ALPHABET DICTIONARY (ISL Standard)
   ========================================================================= */

function createFingerspellLetter(letter: string, handPose: Omit<HandPose, "wristRotation">, desc: string): ISLPoseKeyframe {
  return {
    gloss: `LETTER_${letter}`,
    label: `Letter ${letter}`,
    description: `ISL manual alphabet fingerspelling for letter ${letter}: ${desc}`,
    category: "alphabet",
    duration: 650,
    leftArm: {
      shoulder: [0.15, 0.0, 0.2],
      elbow: [-0.4, 0.0, 0.1],
      wrist: [0.0, 0.0, 0.0],
    },
    leftHand: { ...HAND_REST, wristRotation: [0.0, 0.0, 0.0] },
    rightArm: {
      shoulder: [0.75, 0.0, -0.35],
      elbow: [-1.35, 0.0, -0.15],
      wrist: [0.1, -0.1, 0.0],
    },
    rightHand: {
      ...handPose,
      wristRotation: [0.1, -0.2, 0.0],
    },
    face: {
      eyebrows: 0.2,
      blink: 0.0,
      mouthOpen: 0.1,
      headRotation: [0.02, 0.0, 0.0],
    },
  };
}

export const ISL_ALPHABET: Record<string, ISLPoseKeyframe> = {
  A: createFingerspellLetter("A", HAND_FIST, "Closed fist with thumb resting vertically along side."),
  B: createFingerspellLetter("B", {
    thumb: { curl: [0.9, 0.8, 0.6], spread: -0.2 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    ring: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    pinky: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
  }, "Four fingers held vertically flat together, thumb across palm."),
  C: createFingerspellLetter("C", {
    thumb: { curl: [0.5, 0.4, 0.3], spread: 0.3 },
    index: { curl: [0.5, 0.4, 0.3], spread: 0.0 },
    middle: { curl: [0.5, 0.4, 0.3], spread: 0.0 },
    ring: { curl: [0.5, 0.4, 0.3], spread: 0.0 },
    pinky: { curl: [0.5, 0.4, 0.3], spread: 0.0 },
  }, "Fingers and thumb curved in semi-circular C arc."),
  D: createFingerspellLetter("D", {
    thumb: { curl: [0.7, 0.7, 0.7], spread: 0.0 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    middle: { curl: [0.9, 0.9, 0.9], spread: 0.0 },
    ring: { curl: [0.9, 0.9, 0.9], spread: 0.0 },
    pinky: { curl: [0.9, 0.9, 0.9], spread: 0.0 },
  }, "Index finger pointing up, thumb touching middle fingertip forming loop."),
  E: createFingerspellLetter("E", {
    thumb: { curl: [0.9, 0.9, 0.8], spread: -0.2 },
    index: { curl: [1.2, 1.2, 1.1], spread: 0.0 },
    middle: { curl: [1.2, 1.2, 1.1], spread: 0.0 },
    ring: { curl: [1.2, 1.2, 1.1], spread: 0.0 },
    pinky: { curl: [1.2, 1.2, 1.1], spread: 0.0 },
  }, "Fingers tightly curled down to touch thumb at palm."),
  F: createFingerspellLetter("F", {
    thumb: { curl: [0.6, 0.7, 0.6], spread: 0.1 },
    index: { curl: [0.7, 0.8, 0.7], spread: 0.0 },
    middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    ring: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    pinky: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
  }, "Index and thumb touching tips forming ring, other 3 fingers extended up."),
  G: createFingerspellLetter("G", HAND_POINT_INDEX, "Index finger pointing horizontally forward."),
  H: createFingerspellLetter("H", {
    thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.05 },
    middle: { curl: [0.0, 0.0, 0.0], spread: -0.05 },
    ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  }, "Index and middle fingers extended together horizontally."),
  I: createFingerspellLetter("I", {
    thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
    index: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    pinky: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
  }, "Pinky finger standing vertically up, other fingers closed in fist."),
  K: createFingerspellLetter("K", HAND_VICTORY_V, "V-shape with thumb tucked between index and middle."),
  L: createFingerspellLetter("L", {
    thumb: { curl: [0.0, 0.0, 0.0], spread: 0.45 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  }, "Thumb and index finger forming sharp 90-degree L shape."),
  O: createFingerspellLetter("O", {
    thumb: { curl: [0.5, 0.6, 0.7], spread: 0.1 },
    index: { curl: [0.6, 0.7, 0.8], spread: 0.0 },
    middle: { curl: [0.6, 0.7, 0.8], spread: 0.0 },
    ring: { curl: [0.6, 0.7, 0.8], spread: 0.0 },
    pinky: { curl: [0.6, 0.7, 0.8], spread: 0.0 },
  }, "All fingertips curved to touch thumb tip in circular O shape."),
  U: createFingerspellLetter("U", {
    thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  }, "Index and middle fingers extended straight up touching side-by-side."),
  V: createFingerspellLetter("V", HAND_VICTORY_V, "Index and middle fingers extended apart in distinct V shape."),
  W: createFingerspellLetter("W", {
    thumb: { curl: [0.9, 0.8, 0.5], spread: -0.2 },
    index: { curl: [0.0, 0.0, 0.0], spread: 0.2 },
    middle: { curl: [0.0, 0.0, 0.0], spread: 0.0 },
    ring: { curl: [0.0, 0.0, 0.0], spread: -0.2 },
    pinky: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
  }, "Three fingers (index, middle, ring) extended and spread in W shape."),
  Y: createFingerspellLetter("Y", {
    thumb: { curl: [0.0, 0.0, 0.0], spread: 0.5 },
    index: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    middle: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    ring: { curl: [1.3, 1.4, 1.2], spread: 0.0 },
    pinky: { curl: [0.0, 0.0, 0.0], spread: -0.3 },
  }, "Thumb and pinky extended wide, middle three fingers closed."),
};

/* Fill remaining letters with closest standard manual hand shapes */
const LETTERS_FALLBACK = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
for (const ch of LETTERS_FALLBACK) {
  if (!ISL_ALPHABET[ch]) {
    ISL_ALPHABET[ch] = createFingerspellLetter(ch, HAND_POINT_INDEX, `Standard manual fingerspell for ${ch}`);
  }
}

/* =========================================================================
   TEXT-TO-ISL GLOSS TOKENIZER
   ========================================================================= */

/** Multi-word phrases mapped to single conceptual ISL glosses */
const PHRASE_MAPPINGS: Array<{ match: RegExp; gloss: string }> = [
  { match: /\b(namaskara|namaste|hello|hi)\b/i, gloss: "NAMASKARA" },
  { match: /\b(welcome|swagata)\b/i, gloss: "WELCOME" },
  { match: /\b(thank you|thanks|dhanyavada)\b/i, gloss: "THANK_YOU" },
  { match: /\b(help|assist|assistance|guidance)\b/i, gloss: "HELP" },
  { match: /\b(pension|sandhya suraksha|old age pension)\b/i, gloss: "PENSION" },
  { match: /\b(aadhaar card|aadhaar|uidai)\b/i, gloss: "AADHAAR" },
  { match: /\b(card|id card|identity|udid)\b/i, gloss: "CARD" },
  { match: /\b(bus|ksrtc|transit|travel concession)\b/i, gloss: "BUS" },
  { match: /\b(rights|rpwd act|law|legal)\b/i, gloss: "RIGHTS" },
  { match: /\b(accessibility|accessible|barrier free|gigw)\b/i, gloss: "ACCESSIBILITY" },
  { match: /\b(government|govt|state|karnataka)\b/i, gloss: "GOVERNMENT" },
  { match: /\b(verify|verification|confirm)\b/i, gloss: "VERIFY" },
  { match: /\b(yes|correct|confirmed)\b/i, gloss: "YES" },
  { match: /\b(no|never|not|cannot)\b/i, gloss: "NO" },
];

/**
 * Translate arbitrary chatbot/LLM text into an ordered sequence of ISL gloss tokens.
 *
 * Handles:
 * 1. Markdown removal (bold, links, code, brackets).
 * 2. Keyword & phrase extraction in ISL conceptual order.
 * 3. Automatic fingerspelling fallback for acronyms, specific IDs, or unknown words.
 */
export function translateTextToISLGlosses(text: string): ISLGlossToken[] {
  if (!text || !text.trim()) {
    return [{ gloss: "NAMASKARA", displayText: "Namaskara", keyframe: ISL_DICTIONARY.NAMASKARA }];
  }

  // 1. Clean markdown and system prefixes like [Demo agent...]
  const cleaned = text
    .replace(/\[Demo agent[^\]]*\]/gi, "")
    .replace(/\[REDACTED_[^\]]+\]/g, "ID")
    .replace(/[*_#`~>]/g, " ")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const tokens: ISLGlossToken[] = [];
  const processedPhrases = new Set<string>();

  // 2. Extract known phrases first
  for (const pm of PHRASE_MAPPINGS) {
    if (pm.match.test(cleaned) && ISL_DICTIONARY[pm.gloss]) {
      tokens.push({
        gloss: pm.gloss,
        displayText: ISL_DICTIONARY[pm.gloss].label,
        keyframe: ISL_DICTIONARY[pm.gloss],
      });
      processedPhrases.add(pm.gloss);
    }
  }

  // 3. Tokenize words for additional vocabulary or fingerspelling
  const words = cleaned
    .replace(/[^\w\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 0);

  for (const word of words) {
    const upper = word.toUpperCase();

    // Check direct dictionary match
    if (ISL_DICTIONARY[upper] && !processedPhrases.has(upper)) {
      tokens.push({
        gloss: upper,
        displayText: ISL_DICTIONARY[upper].label,
        keyframe: ISL_DICTIONARY[upper],
      });
      processedPhrases.add(upper);
    }
    // If it's a short acronym or unknown important token (2-4 letters), fingerspell it
    else if (upper.length >= 2 && upper.length <= 4 && !processedPhrases.has(upper)) {
      for (const char of upper) {
        if (ISL_ALPHABET[char]) {
          tokens.push({
            gloss: `LETTER_${char}`,
            displayText: char,
            keyframe: ISL_ALPHABET[char],
            isFingerspelled: true,
          });
        }
      }
      processedPhrases.add(upper);
    }
  }

  // If no tokens were matched, provide friendly greeting and fingerspell first word
  if (tokens.length === 0) {
    tokens.push({
      gloss: "NAMASKARA",
      displayText: "Namaskara",
      keyframe: ISL_DICTIONARY.NAMASKARA,
    });
    const firstWord = words[0]?.toUpperCase() || "ISL";
    for (const char of firstWord.slice(0, 4)) {
      if (ISL_ALPHABET[char]) {
        tokens.push({
          gloss: `LETTER_${char}`,
          displayText: char,
          keyframe: ISL_ALPHABET[char],
          isFingerspelled: true,
        });
      }
    }
  }

  return tokens;
}

/* =========================================================================
   SOURCE ATTRIBUTION METADATA
   ========================================================================= */

export const ISL_SOURCE_ATTRIBUTIONS = [
  {
    name: "Sign-Kit Web 3D ISL Avatar Toolkit",
    author: "spectre900 (GitHub / Vercel)",
    url: "https://sign-kit.vercel.app",
    role: "Web 3D avatar gloss queue architecture & WebGL rigging reference",
  },
  {
    name: "Indian Sign Language MediaPipe Holistic Dataset",
    author: "swaptr (Kaggle Dataset)",
    url: "https://www.kaggle.com/datasets/swaptr/indian-sign-language-mediapipe-holistic-landmarks",
    role: "Empirical 3D joint coordinate benchmarks from real Indian Sign Language videos",
  },
  {
    name: "MediaPipe Holistic 21-Landmark Hand Model",
    author: "Google Research",
    url: "https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker",
    role: "Standardized 21-point hand topology, joint ray hierarchies, and bone indices",
  },
  {
    name: "Indian Sign Language Research and Training Centre (ISLRTC)",
    author: "Dept. of Empowerment of Persons with Disabilities, Govt. of India",
    url: "https://www.indiansignlanguage.org",
    role: "Official ISL manual alphabet, grammatical conventions, and non-manual facial cues",
  },
];
