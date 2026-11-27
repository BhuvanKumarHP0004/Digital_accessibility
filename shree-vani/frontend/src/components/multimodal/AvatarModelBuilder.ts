/**
 * 3D Indian Sign Language (ISL) Avatar Model Builder
 *
 * Constructs a fully articulated human avatar with complete anatomy:
 * - Head, neck, ears, and sculpted hair.
 * - Face: eyes, pupils, eyelids (blinking), eyebrows (raise/furrow), 3D nose, lips (mouthing).
 * - Upper body: Torso, shoulders, upper arms, elbows, forearms, wrists.
 * - Hands: Detailed palms and ALL 5 articulated fingers per hand (Thumb, Index, Middle, Ring, Pinky)
 *   matching MediaPipe 21-point hand landmark kinematics.
 * - Interpolated pose animation loop (lerp/slerp).
 */

import * as THREE from "three";
import {
  type ISLPoseKeyframe,
  type FingerPose,
  type HandPose,
  type ArmPose,
  type FacePose,
  POSE_REST,
} from "../../lib/isl/islPoseLibrary";

export interface FingerRig {
  mcp: THREE.Group;
  pip: THREE.Group;
  dip: THREE.Group;
  tipMesh: THREE.Mesh;
}

export interface HandRig {
  wristGroup: THREE.Group;
  palmMesh: THREE.Mesh;
  thumb: FingerRig;
  index: FingerRig;
  middle: FingerRig;
  ring: FingerRig;
  pinky: FingerRig;
}

export interface ArmRig {
  shoulder: THREE.Group;
  elbow: THREE.Group;
  wrist: THREE.Group;
  hand: HandRig;
}

export interface FaceRig {
  head: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  leftEyelid: THREE.Mesh;
  rightEyelid: THREE.Mesh;
  leftEyebrow: THREE.Mesh;
  rightEyebrow: THREE.Mesh;
  nose: THREE.Mesh;
  upperLip: THREE.Mesh;
  lowerLip: THREE.Mesh;
  leftEar: THREE.Mesh;
  rightEar: THREE.Mesh;
  hair: THREE.Mesh;
}

export interface AvatarRig {
  root: THREE.Group;
  torso: THREE.Mesh;
  neck: THREE.Mesh;
  face: FaceRig;
  leftArm: ArmRig;
  rightArm: ArmRig;
}

/**
 * Build one articulated finger with 3 phalanges (MCP, PIP, DIP) matching MediaPipe rays.
 */
function buildFinger(
  skinMat: THREE.Material,
  length: number,
  radius: number,
  baseSpreadAngle: number
): FingerRig {
  // Knuckle / MCP joint
  const mcp = new THREE.Group();
  mcp.rotation.z = baseSpreadAngle;

  const phalanx1Len = length * 0.42;
  const phalanx1 = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.95, radius, phalanx1Len, 8),
    skinMat
  );
  phalanx1.position.y = phalanx1Len / 2;
  phalanx1.castShadow = true;
  mcp.add(phalanx1);

  // PIP joint
  const pip = new THREE.Group();
  pip.position.y = phalanx1Len;
  mcp.add(pip);

  const phalanx2Len = length * 0.33;
  const phalanx2 = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.85, radius * 0.95, phalanx2Len, 8),
    skinMat
  );
  phalanx2.position.y = phalanx2Len / 2;
  phalanx2.castShadow = true;
  pip.add(phalanx2);

  // DIP joint
  const dip = new THREE.Group();
  dip.position.y = phalanx2Len;
  pip.add(dip);

  const phalanx3Len = length * 0.25;
  const phalanx3 = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.7, radius * 0.85, phalanx3Len, 8),
    skinMat
  );
  phalanx3.position.y = phalanx3Len / 2;
  phalanx3.castShadow = true;
  dip.add(phalanx3);

  // Fingertip
  const tipGeo = new THREE.SphereGeometry(radius * 0.72, 8, 8);
  const tipMesh = new THREE.Mesh(tipGeo, skinMat);
  tipMesh.position.y = phalanx3Len;
  dip.add(tipMesh);

  return { mcp, pip, dip, tipMesh };
}

/**
 * Build an anatomically complete Hand with Palm plate and ALL 5 articulated fingers.
 */
function buildHand(skinMat: THREE.Material, isRight: boolean): HandRig {
  const wristGroup = new THREE.Group();
  const sign = isRight ? 1 : -1;

  // Realistic Palm Plate (carpal & metacarpal arch)
  const palmGeo = new THREE.BoxGeometry(0.09, 0.11, 0.035);
  // Slightly taper palm towards wrist
  const palmMesh = new THREE.Mesh(palmGeo, skinMat);
  palmMesh.position.set(0, 0.055, 0);
  palmMesh.castShadow = true;
  wristGroup.add(palmMesh);

  // Thenar eminence (thumb muscular base mound)
  const thenarGeo = new THREE.SphereGeometry(0.03, 8, 8);
  thenarGeo.scale(1.2, 1.4, 0.9);
  const thenarMesh = new THREE.Mesh(thenarGeo, skinMat);
  thenarMesh.position.set(0.038 * sign, 0.035, 0.01);
  wristGroup.add(thenarMesh);

  // 1. Thumb (Ray 1: MediaPipe 1-4)
  const thumbRig = buildFinger(skinMat, 0.08, 0.015, 0.35 * sign);
  thumbRig.mcp.position.set(0.045 * sign, 0.03, 0.01);
  thumbRig.mcp.rotation.y = -0.4 * sign;
  thumbRig.mcp.rotation.x = 0.25;
  wristGroup.add(thumbRig.mcp);

  // 2. Index Finger (Ray 2: MediaPipe 5-8)
  const indexRig = buildFinger(skinMat, 0.095, 0.013, 0.1 * sign);
  indexRig.mcp.position.set(0.032 * sign, 0.11, 0);
  wristGroup.add(indexRig.mcp);

  // 3. Middle Finger (Ray 3: MediaPipe 9-12)
  const middleRig = buildFinger(skinMat, 0.105, 0.0135, 0.0);
  middleRig.mcp.position.set(0.01 * sign, 0.112, 0);
  wristGroup.add(middleRig.mcp);

  // 4. Ring Finger (Ray 4: MediaPipe 13-16)
  const ringRig = buildFinger(skinMat, 0.092, 0.0125, -0.09 * sign);
  ringRig.mcp.position.set(-0.014 * sign, 0.108, 0);
  wristGroup.add(ringRig.mcp);

  // 5. Pinky Finger (Ray 5: MediaPipe 17-20)
  const pinkyRig = buildFinger(skinMat, 0.075, 0.0115, -0.2 * sign);
  pinkyRig.mcp.position.set(-0.035 * sign, 0.098, 0);
  wristGroup.add(pinkyRig.mcp);

  return {
    wristGroup,
    palmMesh,
    thumb: thumbRig,
    index: indexRig,
    middle: middleRig,
    ring: ringRig,
    pinky: pinkyRig,
  };
}

/**
 * Build one full Arm (Shoulder -> Upper Arm -> Elbow -> Forearm -> Wrist -> Hand).
 */
function buildArm(
  clothMat: THREE.Material,
  skinMat: THREE.Material,
  jointMat: THREE.Material,
  isRight: boolean
): ArmRig {
  const sign = isRight ? 1 : -1;

  // Shoulder Joint
  const shoulder = new THREE.Group();
  shoulder.position.set(0.44 * sign, 1.45, 0);

  const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), jointMat);
  shoulder.add(shoulderJoint);

  // Upper Arm (tunic sleeve)
  const upperArmGeo = new THREE.CylinderGeometry(0.075, 0.065, 0.38, 12);
  const upperArm = new THREE.Mesh(upperArmGeo, clothMat);
  upperArm.position.set(0.03 * sign, -0.19, 0);
  upperArm.castShadow = true;
  shoulder.add(upperArm);

  // Elbow Joint
  const elbow = new THREE.Group();
  elbow.position.set(0.06 * sign, -0.38, 0);
  shoulder.add(elbow);

  const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 12), jointMat);
  elbow.add(elbowJoint);

  // Forearm (skin tone)
  const forearmGeo = new THREE.CylinderGeometry(0.06, 0.048, 0.36, 12);
  const forearm = new THREE.Mesh(forearmGeo, skinMat);
  forearm.position.set(0, -0.18, 0);
  forearm.castShadow = true;
  elbow.add(forearm);

  // Wrist Pivot
  const wrist = new THREE.Group();
  wrist.position.set(0, -0.36, 0);
  elbow.add(wrist);

  const wristJoint = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), jointMat);
  wrist.add(wristJoint);

  // Hand
  const hand = buildHand(skinMat, isRight);
  // Point hand naturally downwards from wrist
  hand.wristGroup.position.set(0, -0.01, 0);
  hand.wristGroup.rotation.x = Math.PI; // Orient palm forward
  wrist.add(hand.wristGroup);

  return { shoulder, elbow, wrist, hand };
}

/**
 * Build the full Head, Face, Eyes, Eyelids, Eyebrows, 3D Nose, Lips, Ears, and Hair.
 */
function buildFace(skinMat: THREE.Material, hairMat: THREE.Material): FaceRig {
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.84, 0);

  // 1. Head Cranium & Jaw
  const headGeo = new THREE.SphereGeometry(0.24, 24, 24);
  headGeo.scale(1.0, 1.18, 0.96);
  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Chin/jaw definition
  const chinGeo = new THREE.SphereGeometry(0.1, 16, 16);
  chinGeo.scale(1.2, 0.9, 1.1);
  const chin = new THREE.Mesh(chinGeo, skinMat);
  chin.position.set(0, -0.22, 0.12);
  headGroup.add(chin);

  // 2. Sculpted Hair
  const hairCapGeo = new THREE.SphereGeometry(0.252, 20, 20);
  hairCapGeo.scale(1.03, 1.05, 1.06);
  const hair = new THREE.Mesh(hairCapGeo, hairMat);
  hair.position.set(0, 0.07, -0.03);
  headGroup.add(hair);

  // Front hair volume/bangs
  const hairFrontGeo = new THREE.BoxGeometry(0.22, 0.08, 0.08);
  const hairFront = new THREE.Mesh(hairFrontGeo, hairMat);
  hairFront.position.set(0, 0.22, 0.18);
  hairFront.rotation.x = 0.2;
  headGroup.add(hairFront);

  // 3. Ears (Left & Right)
  const earGeo = new THREE.CylinderGeometry(0.04, 0.02, 0.09, 8);
  earGeo.scale(0.5, 1, 0.8);

  const leftEar = new THREE.Mesh(earGeo, skinMat);
  leftEar.position.set(-0.245, 0.0, -0.02);
  leftEar.rotation.z = -0.15;
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, skinMat);
  rightEar.position.set(0.245, 0.0, -0.02);
  rightEar.rotation.z = 0.15;
  headGroup.add(rightEar);

  // 4. Eyes (Sclera + Iris + Pupil)
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xF8F9FA, roughness: 0.2 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x3E2723, roughness: 0.3 }); // Rich brown iris
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });

  function createEyeEyeBall(xOffset: number): { eyeBall: THREE.Mesh; eyelid: THREE.Mesh } {
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 16), eyeWhiteMat);
    eyeBall.position.set(xOffset, 0.04, 0.215);

    // Iris
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.005, 16), irisMat);
    iris.rotation.x = Math.PI / 2;
    iris.position.z = 0.038;
    eyeBall.add(iris);

    // Pupil
    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.006, 16), pupilMat);
    pupil.rotation.x = Math.PI / 2;
    pupil.position.z = 0.04;
    eyeBall.add(pupil);

    // Eyelid for blinking
    const eyelidGeo = new THREE.SphereGeometry(0.042, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    const eyelid = new THREE.Mesh(eyelidGeo, skinMat);
    eyelid.position.set(xOffset, 0.04, 0.216);
    eyelid.rotation.x = -Math.PI / 2; // Default open
    headGroup.add(eyelid);

    headGroup.add(eyeBall);
    return { eyeBall, eyelid };
  }

  const { eyeBall: leftEye, eyelid: leftEyelid } = createEyeEyeBall(-0.08);
  const { eyeBall: rightEye, eyelid: rightEyelid } = createEyeEyeBall(0.08);

  // 5. Eyebrows (Arched, movable for ISL non-manual markers)
  const browGeo = new THREE.BoxGeometry(0.075, 0.016, 0.02);
  const browMat = new THREE.MeshStandardMaterial({ color: 0x1A120E, roughness: 0.9 });

  const leftEyebrow = new THREE.Mesh(browGeo, browMat);
  leftEyebrow.position.set(-0.08, 0.095, 0.22);
  leftEyebrow.rotation.z = 0.12;
  headGroup.add(leftEyebrow);

  const rightEyebrow = new THREE.Mesh(browGeo, browMat);
  rightEyebrow.position.set(0.08, 0.095, 0.22);
  rightEyebrow.rotation.z = -0.12;
  headGroup.add(rightEyebrow);

  // 6. Distinct 3D Nose (Bridge + Tip)
  const noseGroup = new THREE.Group();
  noseGroup.position.set(0, 0.0, 0.23);

  const noseBridgeGeo = new THREE.CylinderGeometry(0.015, 0.022, 0.06, 8);
  const noseBridge = new THREE.Mesh(noseBridgeGeo, skinMat);
  noseBridge.rotation.x = 0.2;
  noseGroup.add(noseBridge);

  const noseTipGeo = new THREE.SphereGeometry(0.024, 12, 12);
  const nose = new THREE.Mesh(noseTipGeo, skinMat);
  nose.position.set(0, -0.026, 0.02);
  noseGroup.add(nose);
  headGroup.add(noseGroup);

  // 7. Lips & Mouth Cavity (Articulated mouthing)
  const lipMat = new THREE.MeshStandardMaterial({ color: 0xB85D50, roughness: 0.5 }); // Natural lip rose
  const lipGeo = new THREE.BoxGeometry(0.065, 0.014, 0.02);

  const upperLip = new THREE.Mesh(lipGeo, lipMat);
  upperLip.position.set(0, -0.11, 0.225);
  headGroup.add(upperLip);

  const lowerLip = new THREE.Mesh(lipGeo, lipMat);
  lowerLip.position.set(0, -0.132, 0.222);
  headGroup.add(lowerLip);

  return {
    head: headGroup,
    leftEye,
    rightEye,
    leftEyelid,
    rightEyelid,
    leftEyebrow,
    rightEyebrow,
    nose,
    upperLip,
    lowerLip,
    leftEar,
    rightEar,
    hair,
  };
}

/**
 * Build the entire 3D Avatar Human Rig.
 */
export function buildProceduralAvatarRig(): AvatarRig {
  const root = new THREE.Group();
  root.position.set(0, -0.2, 0);

  // High-fidelity standard materials
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xE8A87C, // Warm Indian skin tone
    roughness: 0.55,
    metalness: 0.05,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x1E140F, // Dark black-brown
    roughness: 0.85,
  });

  const clothMat = new THREE.MeshStandardMaterial({
    color: 0x1F5F4A, // Deep spruce green tunic
    roughness: 0.7,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0xC2542D, // Terracotta joint markers
    roughness: 0.35,
  });

  // Torso / Shoulders
  const torsoGeo = new THREE.CylinderGeometry(0.38, 0.32, 0.86, 16);
  const torso = new THREE.Mesh(torsoGeo, clothMat);
  torso.position.y = 1.0;
  torso.castShadow = true;
  root.add(torso);

  // Neck
  const neckGeo = new THREE.CylinderGeometry(0.12, 0.145, 0.22, 16);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 1.54;
  neck.castShadow = true;
  root.add(neck);

  // Collar ring
  const collarGeo = new THREE.TorusGeometry(0.21, 0.035, 8, 24);
  const collar = new THREE.Mesh(collarGeo, clothMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.45;
  root.add(collar);

  // Face & Head
  const face = buildFace(skinMat, hairMat);
  root.add(face.head);

  // Arms & Hands
  const leftArm = buildArm(clothMat, skinMat, jointMat, false);
  root.add(leftArm.shoulder);

  const rightArm = buildArm(clothMat, skinMat, jointMat, true);
  root.add(rightArm.shoulder);

  return { root, torso, neck, face, leftArm, rightArm };
}

/**
 * Apply finger pose curls and spreads to a finger rig with smooth interpolation.
 */
function applyFingerPose(rig: FingerRig, pose: FingerPose, alpha: number) {
  // Curl: MCP, PIP, DIP flexion around X-axis
  rig.mcp.rotation.x = THREE.MathUtils.lerp(rig.mcp.rotation.x, pose.curl[0], alpha);
  rig.pip.rotation.x = THREE.MathUtils.lerp(rig.pip.rotation.x, pose.curl[1], alpha);
  rig.dip.rotation.x = THREE.MathUtils.lerp(rig.dip.rotation.x, pose.curl[2], alpha);

  // Lateral spread around Z-axis
  rig.mcp.rotation.z = THREE.MathUtils.lerp(rig.mcp.rotation.z, pose.spread, alpha);
}

/**
 * Apply hand pose to wrist & all 5 fingers.
 */
function applyHandPose(hand: HandRig, pose: HandPose, alpha: number) {
  // Wrist rotation
  hand.wristGroup.rotation.x = THREE.MathUtils.lerp(hand.wristGroup.rotation.x, pose.wristRotation[0], alpha);
  hand.wristGroup.rotation.y = THREE.MathUtils.lerp(hand.wristGroup.rotation.y, pose.wristRotation[1], alpha);
  hand.wristGroup.rotation.z = THREE.MathUtils.lerp(hand.wristGroup.rotation.z, pose.wristRotation[2], alpha);

  // 5 Fingers
  applyFingerPose(hand.thumb, pose.thumb, alpha);
  applyFingerPose(hand.index, pose.index, alpha);
  applyFingerPose(hand.middle, pose.middle, alpha);
  applyFingerPose(hand.ring, pose.ring, alpha);
  applyFingerPose(hand.pinky, pose.pinky, alpha);
}

/**
 * Apply arm shoulder, elbow, and wrist rotations.
 */
function applyArmPose(arm: ArmRig, armPose: ArmPose, handPose: HandPose, alpha: number) {
  arm.shoulder.rotation.x = THREE.MathUtils.lerp(arm.shoulder.rotation.x, armPose.shoulder[0], alpha);
  arm.shoulder.rotation.y = THREE.MathUtils.lerp(arm.shoulder.rotation.y, armPose.shoulder[1], alpha);
  arm.shoulder.rotation.z = THREE.MathUtils.lerp(arm.shoulder.rotation.z, armPose.shoulder[2], alpha);

  arm.elbow.rotation.x = THREE.MathUtils.lerp(arm.elbow.rotation.x, armPose.elbow[0], alpha);
  arm.elbow.rotation.y = THREE.MathUtils.lerp(arm.elbow.rotation.y, armPose.elbow[1], alpha);
  arm.elbow.rotation.z = THREE.MathUtils.lerp(arm.elbow.rotation.z, armPose.elbow[2], alpha);

  arm.wrist.rotation.x = THREE.MathUtils.lerp(arm.wrist.rotation.x, armPose.wrist[0], alpha);
  arm.wrist.rotation.y = THREE.MathUtils.lerp(arm.wrist.rotation.y, armPose.wrist[1], alpha);
  arm.wrist.rotation.z = THREE.MathUtils.lerp(arm.wrist.rotation.z, armPose.wrist[2], alpha);

  applyHandPose(arm.hand, handPose, alpha);
}

/**
 * Apply facial expressions: Eyebrows raise/furrow, eye blink, mouthing open/close, head tilt.
 */
function applyFacePose(face: FaceRig, pose: FacePose, alpha: number) {
  // Head tilt / rotation
  face.head.rotation.x = THREE.MathUtils.lerp(face.head.rotation.x, pose.headRotation[0], alpha);
  face.head.rotation.y = THREE.MathUtils.lerp(face.head.rotation.y, pose.headRotation[1], alpha);
  face.head.rotation.z = THREE.MathUtils.lerp(face.head.rotation.z, pose.headRotation[2], alpha);

  // Eyebrows vertical offset based on raise/furrow
  const browBaseY = 0.095;
  const browOffset = pose.eyebrows * 0.025;
  face.leftEyebrow.position.y = THREE.MathUtils.lerp(face.leftEyebrow.position.y, browBaseY + browOffset, alpha);
  face.rightEyebrow.position.y = THREE.MathUtils.lerp(face.rightEyebrow.position.y, browBaseY + browOffset, alpha);

  // Eyebrow furrow angle
  const browAngle = pose.eyebrows < 0 ? -0.25 * pose.eyebrows : 0.12;
  face.leftEyebrow.rotation.z = THREE.MathUtils.lerp(face.leftEyebrow.rotation.z, browAngle, alpha);
  face.rightEyebrow.rotation.z = THREE.MathUtils.lerp(face.rightEyebrow.rotation.z, -browAngle, alpha);

  // Eyelids blink: -Math.PI/2 (open) to 0 (closed)
  const blinkRot = THREE.MathUtils.lerp(-Math.PI / 2, 0.05, pose.blink);
  face.leftEyelid.rotation.x = THREE.MathUtils.lerp(face.leftEyelid.rotation.x, blinkRot, alpha);
  face.rightEyelid.rotation.x = THREE.MathUtils.lerp(face.rightEyelid.rotation.x, blinkRot, alpha);

  // Mouth open / mouthing
  const mouthOpenDelta = pose.mouthOpen * 0.035;
  face.lowerLip.position.y = THREE.MathUtils.lerp(face.lowerLip.position.y, -0.132 - mouthOpenDelta, alpha);
}

/**
 * Interpolate entire avatar rig towards target keyframe with smooth easing.
 */
export function interpolateAvatarToPose(rig: AvatarRig, target: ISLPoseKeyframe, alpha: number = 0.12) {
  applyArmPose(rig.leftArm, target.leftArm, target.leftHand, alpha);
  applyArmPose(rig.rightArm, target.rightArm, target.rightHand, alpha);
  applyFacePose(rig.face, target.face, alpha);
}
