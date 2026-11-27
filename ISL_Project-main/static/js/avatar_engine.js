/**
 * Live 3D Indian Sign Language (ISL) Avatar & Real-Time Gesture Engine.
 * 
 * Features:
 * 1. Realistic human proportions: Anatomically detailed head, sculpted hair, ears,
 *    eyes with dark pupils and white sclera, eyelids with periodic natural blinking,
 *    eyebrows with furrow/raise cues, 3D nose bridge and nostrils, upper & lower lips with mouthing.
 * 2. Complete upper body: Torso, neck, collar, left and right clavicles, shoulders, elbows, forearms, wrists, and palms.
 * 3. FULL 5-FINGER INDIVIDUAL ARTICULATION per hand (Thumb, Index, Middle, Ring, Pinky with MCP, PIP, DIP joints)
 *    matching Google MediaPipe 21-hand landmark ray topology.
 * 4. Real-time continuous text-to-ISL streaming: smooth slerp/lerp skeletal blending, dynamic queueing,
 *    fingerspelling transitions, holds, and idle breathing.
 */

(function (window) {
  "use strict";

  // Check if THREE is loaded
  if (typeof THREE === "undefined") {
    console.error("[ISLAvatarEngine] THREE.js is not loaded.");
    return;
  }

  class ISLAvatarRig {
    constructor(containerElement, options = {}) {
      this.container = containerElement;
      this.options = Object.assign({
        width: containerElement.clientWidth || 400,
        height: containerElement.clientHeight || 340,
        speed: 1.0,
        autoPlay: true,
        onTokenChange: null,
        onQueueComplete: null
      }, options);

      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.rig = null;
      this.animFrameId = null;

      // Queue and streaming state
      this.queue = [];
      this.currentIndex = 0;
      this.tokenDurationLeft = 0;
      this.isPlaying = this.options.autoPlay;
      this.speed = this.options.speed;
      this.isStreaming = false;

      // Poses and presets
      this.poseLibrary = {};
      this.neutralPose = null;
      this.currentInterpolatedPose = null;

      this.initScene();
      this.buildAvatar();
      this.startLoop();
    }

    initScene() {
      const width = this.options.width;
      const height = this.options.height;

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x0f172a); // Slate-900 dark contrast theme

      this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      this.camera.position.set(0, 1.48, 2.35);
      this.camera.lookAt(0, 1.36, 0);

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      this.renderer.setSize(width, height);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.1;

      this.container.innerHTML = "";
      this.container.appendChild(this.renderer.domElement);

      // Studio Lighting
      const ambientLight = new THREE.AmbientLight(0xfff7ee, 1.5);
      this.scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.6);
      keyLight.position.set(1.5, 3.2, 2.8);
      keyLight.castShadow = true;
      this.scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.8); // Subtle cyan fill
      fillLight.position.set(-2.0, 1.8, 1.8);
      this.scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.2); // Warm amber rim
      rimLight.position.set(-1.5, 2.5, -2.0);
      this.scene.add(rimLight);

      // Resize observer
      const resizeObserver = new ResizeObserver(() => this.onResize());
      resizeObserver.observe(this.container);
    }

    onResize() {
      if (!this.container || !this.renderer || !this.camera) return;
      const w = this.container.clientWidth || 400;
      const h = this.container.clientHeight || 340;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    }

    buildAvatar() {
      const root = new THREE.Group();
      root.position.set(0, -0.15, 0);
      this.scene.add(root);

      // Materials
      const skinMat = new THREE.MeshStandardMaterial({
        color: 0xdeb887, // Natural warm skin tone
        roughness: 0.55,
        metalness: 0.05
      });
      const hairMat = new THREE.MeshStandardMaterial({
        color: 0x1e1b18,
        roughness: 0.85
      });
      const tunicMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7, // Vibrant civic blue tunic
        roughness: 0.65
      });
      const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.2 });
      const irisMat = new THREE.MeshStandardMaterial({ color: 0x2b1d0c, roughness: 0.3 });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
      const lipMat = new THREE.MeshStandardMaterial({ color: 0xbe695b, roughness: 0.45 });
      const browMat = new THREE.MeshStandardMaterial({ color: 0x261c14, roughness: 0.9 });

      // Torso
      const torsoGeo = new THREE.CylinderGeometry(0.32, 0.28, 0.82, 24);
      const torso = new THREE.Mesh(torsoGeo, tunicMat);
      torso.position.y = 0.92;
      torso.castShadow = true;
      root.add(torso);

      // Collar
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 12, 32), skinMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = 1.34;
      root.add(collar);

      // Neck
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.11, 0.18, 20), skinMat);
      neck.position.y = 1.40;
      root.add(neck);

      // Head Group
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.58, 0);
      root.add(headGroup);

      // Cranium / Skull
      const skullGeo = new THREE.SphereGeometry(0.19, 32, 32);
      skullGeo.scale(1.0, 1.16, 0.98);
      const skull = new THREE.Mesh(skullGeo, skinMat);
      headGroup.add(skull);

      // Sculpted Hair
      const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.205, 24, 24), hairMat);
      hairTop.scale.set(1.02, 0.88, 1.05);
      hairTop.position.set(0, 0.07, -0.02);
      headGroup.add(hairTop);

      // Hair Bangs
      const bangs = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.21, 0.08, 20), hairMat);
      bangs.position.set(0, 0.14, 0.04);
      bangs.rotation.x = 0.3;
      headGroup.add(bangs);

      // Ears
      const earGeo = new THREE.SphereGeometry(0.042, 12, 12);
      earGeo.scale(0.4, 1.0, 0.7);
      const leftEar = new THREE.Mesh(earGeo, skinMat);
      leftEar.position.set(0.19, 0.0, -0.02);
      headGroup.add(leftEar);
      const rightEar = leftEar.clone();
      rightEar.position.set(-0.19, 0.0, -0.02);
      headGroup.add(rightEar);

      // 3D Nose Bridge & Tip
      const noseBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.065, 8), skinMat);
      noseBridge.position.set(0, 0.015, 0.188);
      noseBridge.rotation.x = 0.12;
      headGroup.add(noseBridge);

      const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 12), skinMat);
      noseTip.position.set(0, -0.018, 0.20);
      headGroup.add(noseTip);

      // Eyes & Eyelids Helper
      const buildEye = (isLeft) => {
        const eyeGroup = new THREE.Group();
        const eyeX = isLeft ? 0.065 : -0.065;
        eyeGroup.position.set(eyeX, 0.045, 0.165);

        // Eyeball Sclera
        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.032, 16, 16), eyeWhiteMat);
        eyeGroup.add(sclera);

        // Iris
        const iris = new THREE.Mesh(new THREE.CircleGeometry(0.016, 16), irisMat);
        iris.position.set(0, 0, 0.031);
        eyeGroup.add(iris);

        // Pupil
        const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), pupilMat);
        pupil.position.set(0, 0, 0.032);
        eyeGroup.add(pupil);

        // Eyelid (Pivot at center)
        const eyelidPivot = new THREE.Group();
        const eyelid = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), skinMat);
        eyelid.rotation.x = -Math.PI / 2; // Open by default
        eyelidPivot.add(eyelid);
        eyeGroup.add(eyelidPivot);

        headGroup.add(eyeGroup);
        return { eyeGroup, eyelidPivot, eyelid };
      };

      const leftEyeRig = buildEye(true);
      const rightEyeRig = buildEye(false);

      // Eyebrows
      const browGeo = new THREE.BoxGeometry(0.055, 0.012, 0.018);
      const leftBrow = new THREE.Mesh(browGeo, browMat);
      leftBrow.position.set(0.068, 0.095, 0.178);
      leftBrow.rotation.z = -0.12;
      headGroup.add(leftBrow);

      const rightBrow = new THREE.Mesh(browGeo, browMat);
      rightBrow.position.set(-0.068, 0.095, 0.178);
      rightBrow.rotation.z = 0.12;
      headGroup.add(rightBrow);

      // Lips
      const lipGeo = new THREE.CylinderGeometry(0.010, 0.012, 0.062, 12);
      const upperLip = new THREE.Mesh(lipGeo, lipMat);
      upperLip.rotation.z = Math.PI / 2;
      upperLip.position.set(0, -0.095, 0.185);
      headGroup.add(upperLip);

      const lowerLip = new THREE.Mesh(lipGeo, lipMat);
      lowerLip.rotation.z = Math.PI / 2;
      lowerLip.position.set(0, -0.118, 0.180);
      headGroup.add(lowerLip);

      // Helper to build 5-FINGER ARTICULATED HAND (Matching MediaPipe 21 Landmarks)
      const buildHand = (isLeft) => {
        const wristGroup = new THREE.Group();

        // Palm Plate
        const palm = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.10, 0.024), skinMat);
        palm.position.set(0, -0.05, 0);
        wristGroup.add(palm);

        // Thenar Eminence (Thumb base muscle)
        const thenarX = isLeft ? 0.038 : -0.038;
        const thenar = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), skinMat);
        thenar.scale.set(0.8, 1.1, 0.7);
        thenar.position.set(thenarX, -0.035, 0.008);
        wristGroup.add(thenar);

        // Build one finger with 3 phalanges (MCP, PIP, DIP) + Tip
        const buildFinger = (len, radius, baseSpread, isThumb = false) => {
          const mcp = new THREE.Group();
          mcp.rotation.z = baseSpread;

          const p1Len = len * 0.42;
          const p1 = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.95, p1Len, 8), skinMat);
          p1.position.y = -p1Len / 2;
          mcp.add(p1);

          const pip = new THREE.Group();
          pip.position.y = -p1Len;
          mcp.add(pip);

          const p2Len = len * 0.33;
          const p2 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.95, radius * 0.88, p2Len, 8), skinMat);
          p2.position.y = -p2Len / 2;
          pip.add(p2);

          const dip = new THREE.Group();
          dip.position.y = -p2Len;
          pip.add(dip);

          const p3Len = len * 0.25;
          const p3 = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.88, radius * 0.75, p3Len, 8), skinMat);
          p3.position.y = -p3Len / 2;
          dip.add(p3);

          const tip = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.78, 8, 8), skinMat);
          tip.position.y = -p3Len;
          dip.add(tip);

          return { mcp, pip, dip, isThumb };
        };

        // Attach 5 Fingers
        // Thumb (CMC -> MCP -> IP -> Tip)
        const thumbRig = buildFinger(0.068, 0.013, isLeft ? 0.48 : -0.48, true);
        thumbRig.mcp.position.set(thenarX, -0.04, 0.012);
        wristGroup.add(thumbRig.mcp);

        // Index
        const indexX = isLeft ? 0.028 : -0.028;
        const indexRig = buildFinger(0.082, 0.011, isLeft ? 0.06 : -0.06);
        indexRig.mcp.position.set(indexX, -0.10, 0);
        wristGroup.add(indexRig.mcp);

        // Middle
        const middleX = isLeft ? 0.009 : -0.009;
        const middleRig = buildFinger(0.090, 0.0115, 0.0);
        middleRig.mcp.position.set(middleX, -0.102, 0);
        wristGroup.add(middleRig.mcp);

        // Ring
        const ringX = isLeft ? -0.010 : 0.010;
        const ringRig = buildFinger(0.082, 0.0105, isLeft ? -0.06 : 0.06);
        ringRig.mcp.position.set(ringX, -0.099, 0);
        wristGroup.add(ringRig.mcp);

        // Pinky
        const pinkyX = isLeft ? -0.028 : 0.028;
        const pinkyRig = buildFinger(0.068, 0.0095, isLeft ? -0.12 : 0.12);
        pinkyRig.mcp.position.set(pinkyX, -0.093, 0);
        wristGroup.add(pinkyRig.mcp);

        return {
          wristGroup,
          thumb: thumbRig,
          index: indexRig,
          middle: middleRig,
          ring: ringRig,
          pinky: pinkyRig
        };
      };

      // Helper to build Arm Hierarchy (Shoulder -> Elbow -> Wrist -> Hand)
      const buildArm = (isLeft) => {
        const shoulder = new THREE.Group();
        const sX = isLeft ? 0.38 : -0.38;
        shoulder.position.set(sX, 1.28, 0);
        root.add(shoulder);

        // Upper Arm
        const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.32, 12), tunicMat);
        upperArm.position.y = -0.16;
        shoulder.add(upperArm);

        // Elbow
        const elbow = new THREE.Group();
        elbow.position.y = -0.32;
        shoulder.add(elbow);

        // Forearm
        const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.28, 12), skinMat);
        forearm.position.y = -0.14;
        elbow.add(forearm);

        // Wrist
        const wrist = new THREE.Group();
        wrist.position.y = -0.28;
        elbow.add(wrist);

        // Hand
        const hand = buildHand(isLeft);
        wrist.add(hand.wristGroup);

        return { shoulder, elbow, wrist, hand };
      };

      const leftArm = buildArm(true);
      const rightArm = buildArm(false);

      this.rig = {
        root,
        torso,
        neck,
        headGroup,
        leftBrow,
        rightBrow,
        upperLip,
        lowerLip,
        leftEyeRig,
        rightEyeRig,
        leftArm,
        rightArm
      };
    }

    // Kinematic Pose Application with smooth Lerp
    applyFingerPose(fingerRig, angles, alpha) {
      if (!fingerRig || !angles) return;
      const curl = angles.curl || [0, 0, 0];
      const spread = angles.spread || 0;

      // Flexion along X axis
      fingerRig.mcp.rotation.x = THREE.MathUtils.lerp(fingerRig.mcp.rotation.x, curl[0] || 0, alpha);
      fingerRig.pip.rotation.x = THREE.MathUtils.lerp(fingerRig.pip.rotation.x, curl[1] || 0, alpha);
      fingerRig.dip.rotation.x = THREE.MathUtils.lerp(fingerRig.dip.rotation.x, curl[2] || 0, alpha);

      // Lateral spread along Z axis
      fingerRig.mcp.rotation.z = THREE.MathUtils.lerp(fingerRig.mcp.rotation.z, spread, alpha);
    }

    applyHandPose(handRig, handPose, alpha) {
      if (!handRig || !handPose) return;
      const wRot = handPose.wrist_rotation || [0, 0, 0];
      handRig.wristGroup.rotation.x = THREE.MathUtils.lerp(handRig.wristGroup.rotation.x, wRot[0] || 0, alpha);
      handRig.wristGroup.rotation.y = THREE.MathUtils.lerp(handRig.wristGroup.rotation.y, wRot[1] || 0, alpha);
      handRig.wristGroup.rotation.z = THREE.MathUtils.lerp(handRig.wristGroup.rotation.z, wRot[2] || 0, alpha);

      this.applyFingerPose(handRig.thumb, handPose.thumb, alpha);
      this.applyFingerPose(handRig.index, handPose.index, alpha);
      this.applyFingerPose(handRig.middle, handPose.middle, alpha);
      this.applyFingerPose(handRig.ring, handPose.ring, alpha);
      this.applyFingerPose(handRig.pinky, handPose.pinky, alpha);
    }

    applyArmPose(armRig, armPose, handPose, alpha) {
      if (!armRig || !armPose) return;
      const sh = armPose.shoulder || [0, 0, 0];
      const el = armPose.elbow || [0, 0, 0];
      const wr = armPose.wrist || [0, 0, 0];

      armRig.shoulder.rotation.x = THREE.MathUtils.lerp(armRig.shoulder.rotation.x, sh[0] || 0, alpha);
      armRig.shoulder.rotation.y = THREE.MathUtils.lerp(armRig.shoulder.rotation.y, sh[1] || 0, alpha);
      armRig.shoulder.rotation.z = THREE.MathUtils.lerp(armRig.shoulder.rotation.z, sh[2] || 0, alpha);

      armRig.elbow.rotation.x = THREE.MathUtils.lerp(armRig.elbow.rotation.x, el[0] || 0, alpha);
      armRig.elbow.rotation.y = THREE.MathUtils.lerp(armRig.elbow.rotation.y, el[1] || 0, alpha);
      armRig.elbow.rotation.z = THREE.MathUtils.lerp(armRig.elbow.rotation.z, el[2] || 0, alpha);

      armRig.wrist.position.x = THREE.MathUtils.lerp(armRig.wrist.position.x, wr[0] || 0, alpha);
      armRig.wrist.position.y = THREE.MathUtils.lerp(armRig.wrist.position.y, -0.28 + (wr[1] || 0), alpha);
      armRig.wrist.position.z = THREE.MathUtils.lerp(armRig.wrist.position.z, wr[2] || 0, alpha);

      this.applyHandPose(armRig.hand, handPose, alpha);
    }

    applyFacePose(facePose, alpha, isBlinking, dynamicMouth) {
      if (!this.rig) return;
      const f = facePose || {};
      const hRot = f.head_rotation || [0, 0, 0];

      // Head Tilt
      this.rig.headGroup.rotation.x = THREE.MathUtils.lerp(this.rig.headGroup.rotation.x, hRot[0] || 0, alpha);
      this.rig.headGroup.rotation.y = THREE.MathUtils.lerp(this.rig.headGroup.rotation.y, hRot[1] || 0, alpha);
      this.rig.headGroup.rotation.z = THREE.MathUtils.lerp(this.rig.headGroup.rotation.z, hRot[2] || 0, alpha);

      // Eyebrows
      const browOffset = (f.eyebrows || 0) * 0.022;
      this.rig.leftBrow.position.y = THREE.MathUtils.lerp(this.rig.leftBrow.position.y, 0.095 + browOffset, alpha);
      this.rig.rightBrow.position.y = THREE.MathUtils.lerp(this.rig.rightBrow.position.y, 0.095 + browOffset, alpha);

      // Blinking
      const targetBlinkRot = isBlinking ? 0.0 : -Math.PI / 2;
      this.rig.leftEyeRig.eyelid.rotation.x = THREE.MathUtils.lerp(this.rig.leftEyeRig.eyelid.rotation.x, targetBlinkRot, 0.35);
      this.rig.rightEyeRig.eyelid.rotation.x = THREE.MathUtils.lerp(this.rig.rightEyeRig.eyelid.rotation.x, targetBlinkRot, 0.35);

      // Lips / Mouthing
      const mouthDelta = (dynamicMouth > 0 ? dynamicMouth : (f.mouth_open || 0)) * 0.035;
      this.rig.lowerLip.position.y = THREE.MathUtils.lerp(this.rig.lowerLip.position.y, -0.118 - mouthDelta, alpha);
    }

    // Main Animation Loop
    startLoop() {
      let lastTime = performance.now();
      let blinkTimer = 0;
      let mouthTimer = 0;
      let isBlinking = false;

      const animate = (time) => {
        this.animFrameId = requestAnimationFrame(animate);

        const deltaMs = Math.min(time - lastTime, 50);
        lastTime = time;

        if (!this.rig) return;

        // Subtle idle breathing
        const breath = Math.sin(time * 0.002) * 0.008;
        this.rig.torso.position.y = 0.92 + breath;

        // Natural eye blinking (every 3.6s)
        blinkTimer += deltaMs;
        if (blinkTimer > 3600) {
          isBlinking = true;
          if (blinkTimer > 3750) {
            isBlinking = false;
            blinkTimer = Math.random() * 800;
          }
        }

        // Active Gesture or Neutral
        const currentToken = this.queue[this.currentIndex];
        const isSigning = this.isPlaying && !!currentToken;

        // Dynamic mouth movement during signing
        let dynamicMouth = 0.0;
        if (isSigning) {
          mouthTimer += deltaMs * 0.012 * this.speed;
          dynamicMouth = (Math.sin(mouthTimer) + 1) * 0.22;
        }

        // Target Pose
        const targetPose = (isSigning && currentToken && currentToken.pose) ? currentToken.pose : this.neutralPose;

        if (targetPose) {
          const lerpAlpha = Math.min(0.10 * (this.speed || 1.0), 0.35);
          this.applyArmPose(this.rig.leftArm, targetPose.left_arm, targetPose.left_hand, lerpAlpha);
          this.applyArmPose(this.rig.rightArm, targetPose.right_arm, targetPose.right_hand, lerpAlpha);
          this.applyFacePose(targetPose.face, lerpAlpha, isBlinking, dynamicMouth);
        }

        // Advance sequence
        if (isSigning && currentToken) {
          this.tokenDurationLeft -= deltaMs * this.speed;
          if (this.tokenDurationLeft <= 0) {
            if (this.currentIndex + 1 < this.queue.length) {
              this.currentIndex++;
              this.tokenDurationLeft = this.queue[this.currentIndex].duration_ms || 1100;
              if (typeof this.options.onTokenChange === "function") {
                this.options.onTokenChange(this.queue[this.currentIndex], this.currentIndex, this.queue.length);
              }
            } else {
              this.isPlaying = false;
              if (typeof this.options.onQueueComplete === "function") {
                this.options.onQueueComplete();
              }
            }
          }
        }

        this.renderer.render(this.scene, this.camera);
      };

      this.animFrameId = requestAnimationFrame(animate);
    }

    // Public API Methods

    setQueue(tokens) {
      this.queue = Array.isArray(tokens) ? tokens : [];
      this.currentIndex = 0;
      this.tokenDurationLeft = this.queue[0]?.duration_ms || 1100;
      this.isPlaying = this.options.autoPlay && this.queue.length > 0;
      if (typeof this.options.onTokenChange === "function" && this.queue.length > 0) {
        this.options.onTokenChange(this.queue[0], 0, this.queue.length);
      }
    }

    appendToken(token) {
      this.queue.push(token);
      if (!this.isPlaying && this.currentIndex >= this.queue.length - 2) {
        this.isPlaying = true;
      }
    }

    play() {
      if (this.queue.length === 0) return;
      if (this.currentIndex >= this.queue.length - 1 && this.tokenDurationLeft <= 0) {
        this.currentIndex = 0;
        this.tokenDurationLeft = this.queue[0]?.duration_ms || 1100;
      }
      this.isPlaying = true;
    }

    pause() {
      this.isPlaying = false;
    }

    replay() {
      if (this.queue.length === 0) return;
      this.currentIndex = 0;
      this.tokenDurationLeft = this.queue[0]?.duration_ms || 1100;
      this.isPlaying = true;
      if (typeof this.options.onTokenChange === "function") {
        this.options.onTokenChange(this.queue[0], 0, this.queue.length);
      }
    }

    stepPrev() {
      if (this.currentIndex > 0) {
        this.currentIndex--;
        this.tokenDurationLeft = this.queue[this.currentIndex]?.duration_ms || 1100;
        if (typeof this.options.onTokenChange === "function") {
          this.options.onTokenChange(this.queue[this.currentIndex], this.currentIndex, this.queue.length);
        }
      }
    }

    stepNext() {
      if (this.currentIndex < this.queue.length - 1) {
        this.currentIndex++;
        this.tokenDurationLeft = this.queue[this.currentIndex]?.duration_ms || 1100;
        if (typeof this.options.onTokenChange === "function") {
          this.options.onTokenChange(this.queue[this.currentIndex], this.currentIndex, this.queue.length);
        }
      }
    }

    setSpeed(speedVal) {
      this.speed = Math.max(0.25, Math.min(2.5, speedVal));
    }

    jumpToIndex(idx) {
      if (idx >= 0 && idx < this.queue.length) {
        this.currentIndex = idx;
        this.tokenDurationLeft = this.queue[idx]?.duration_ms || 1100;
        this.isPlaying = true;
        if (typeof this.options.onTokenChange === "function") {
          this.options.onTokenChange(this.queue[idx], idx, this.queue.length);
        }
      }
    }

    destroy() {
      if (this.animFrameId) {
        cancelAnimationFrame(this.animFrameId);
      }
      if (this.renderer) {
        this.renderer.dispose();
      }
      this.container.innerHTML = "";
    }
  }

  // Export to window
  window.ISLAvatarRig = ISLAvatarRig;

})(window);
