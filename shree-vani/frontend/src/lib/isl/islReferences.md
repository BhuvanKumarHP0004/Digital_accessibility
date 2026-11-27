# Indian Sign Language (ISL) 3D Avatar Specifications & Coordinate References

## 1. Executive Overview & Institutional Purpose
Project **Shree Vani** (Digital Accessibility Evaluation and Improvement of Public Websites) incorporates a 3D Indian Sign Language (ISL) avatar as a Layer 2 multimodal assistive co-pilot. This module empowers deaf and hard-of-hearing citizens (exemplified by field research personas and observations at **Jeevana Jyoti School for the Deaf, Hassan**) to consume public welfare scheme guidance, transit concessions, and civic rights autonomously without intermediate dependency.

---

## 2. Standardized Coordinate & Landmark References

The 3D ISL animation engine adopts the internationally recognized **MediaPipe Holistic 21-Landmark Hand Model** and ISL corpus research standards:

### 2.1 MediaPipe 21-Point Hand Landmark Indexing (Per Hand)
Every hand in our 3D rig maps directly to the standard 21-point topological structure:

```
          8 (Index Tip)    12 (Middle Tip)   16 (Ring Tip)    20 (Pinky Tip)
          |                |                 |                |
          7 (Index DIP)    11 (Middle DIP)   15 (Ring DIP)    19 (Pinky DIP)
          |                |                 |                |
          6 (Index PIP)    10 (Middle PIP)   14 (Ring PIP)    18 (Pinky PIP)
          |                |                 |                |
4 (Thumb) 5 (Index MCP)----9 (Middle MCP)---13 (Ring MCP)---17 (Pinky MCP)
    |            \                 |                 /
3 (Thumb IP)       \               |               /
    |                \             |             /
2 (Thumb MCP)          \           |           /
    |                    \         |         /
1 (Thumb CMC)------------ 0 (Wrist Pivot)
```

- **Wrist Pivot**: Landmark `0` (Reference base for hand orientation and Euler rotation `(rx, ry, rz)`).
- **Thumb (Ray 1)**: CMC `1`, MCP `2`, IP `3`, TIP `4` (2-axis joint allowing abduction, opposition, and flexion).
- **Index Finger (Ray 2)**: MCP `5`, PIP `6`, DIP `7`, TIP `8` (Curl flexion + lateral spread).
- **Middle Finger (Ray 3)**: MCP `9`, PIP `10`, DIP `11`, TIP `12` (Central hand axis reference).
- **Ring Finger (Ray 4)**: MCP `13`, PIP `14`, DIP `15`, TIP `16` (Curl flexion + lateral spread).
- **Pinky Finger (Ray 5)**: MCP `17`, PIP `18`, DIP `19`, TIP `20` (Curl flexion + lateral spread).

### 2.2 Upper-Body Pose & Non-Manual Marker Anchors
- **Head & Neck**: Yaw, pitch, roll rotations for questioning head tilts and affirmative nods.
- **Eyebrows (Non-manual markers)**:
  - Wh-questions (Who, What, Where, How): Furrowed brows (`eyebrows: -0.6 to -1.0`).
  - Yes/No questions & Politeness: Raised brows (`eyebrows: +0.6 to +1.0`).
- **Eyes**: Natural blink cycle (`blink: 0.0 to 1.0`) at 3–4 second intervals and sentence boundaries.
- **Lips & Mouth**: Mouthing articulation (`mouthOpen: 0.0 to 0.8`) synchronized with word syllables.
- **Shoulders & Elbows**: 3-axis rotation for positioning hands in the signing space (from waist to forehead).

---

## 3. Real External Reference Attribution

The avatar's sign parameters, landmark conventions, and ISL vocabulary structure are formally attributed to the following research repositories and bodies:

1. **Sign-Kit Web 3D ISL Avatar Architecture**:
   - *Source*: `spectre900/Sign-Kit-An-Avatar-based-ISL-Toolkit`
   - *Online Demo*: `https://sign-kit.vercel.app`
   - *Contribution*: WebGL Three.js character rigging hierarchy, gloss queue playback architecture, and web text-to-ISL translation concepts.

2. **Indian Sign Language MediaPipe Holistic Landmarks Dataset**:
   - *Source*: `swaptr/indian-sign-language-mediapipe-holistic-landmarks` on Kaggle
   - *Contribution*: Empirical 3D spatial coordinate distributions `(x, y, z)` for face, pose, and hand landmarks extracted from real native ISL video demonstrations.

3. **MediaPipe Holistic / 21-Landmark Hand Model**:
   - *Authority*: Google Research MediaPipe Solutions (`ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker`)
   - *Contribution*: Standard 21-joint skeletal topology per hand for real-time web 3D tracking and inverse kinematics.

4. **Indian Sign Language Research and Training Centre (ISLRTC) & IndianSignLanguage.org**:
   - *Authority*: Ministry of Social Justice & Empowerment, Govt. of India (`islrtc.nic.in` & `indiansignlanguage.org`)
   - *Contribution*: Formal lexical definitions for Indian Sign Language signs:
     - **Namaskara**: Joined palms at chest height with slight bow of head.
     - **Thank You**: Flat hand extending forward from mouth/chin.
     - **Help / Assist**: Supporting flat palm lifting vertical thumbs-up fist.
     - **Scheme / Project**: Grid drafting motion in neutral chest space.
     - **Pension**: Coin rub followed by heart protection gesture.
     - **Card / Aadhaar**: Rectangular boundary framing with thumb scan tap.
     - **Accessibility**: Circular dual open-hand rotational enclosure.
     - **Manual Alphabet (A–Z)**: Standard ISL two-handed and one-handed fingerspelling shapes.

---

## 4. Local Procedural Rig Architecture (Zero-Asset Fallback)

To guarantee that the web application **never crashes, never fails due to network latency, and never presents a blank box**, the system includes a fully articulated procedural human model:
- **Hair & Head**: 3D sculpted hair geometry with volumetric shading, distinct cranial skull, and ear helixes.
- **Face**: Individual 3D sclera, iris, pupil, movable upper/lower eyelids, articulated eyebrows, nose bridge and nostrils, and upper/lower lips.
- **Arms & Hands**: Clavicle, deltoid shoulder, upper arm, articulated elbow, forearm, wrist, palm plate, and **all 5 fingers per hand (14 distinct phalangeal bones per hand, total 28 bones across both hands)** with individual joint rotation pivots.
