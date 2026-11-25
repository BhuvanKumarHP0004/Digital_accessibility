import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Play, Pause, RotateCcw, Volume2, Sparkles, CheckCircle2 } from "lucide-react";

interface SignAvatarProps {
  phrase?: string;
  autoPlay?: boolean;
}

export const SignAvatar: React.FC<SignAvatarProps> = ({
  phrase = "Namaskara",
  autoPlay = true,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentGesture, setCurrentGesture] = useState(phrase);
  const [speed, setSpeed] = useState<number>(1);
  const animFrameId = useRef<number | null>(null);

  // Animation refs
  const leftArmRef = useRef<THREE.Group | null>(null);
  const rightArmRef = useRef<THREE.Group | null>(null);
  const headRef = useRef<THREE.Mesh | null>(null);

  useEffect(() => {
    setCurrentGesture(phrase);
  }, [phrase]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = 280;

    // Three.js Scene Setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1F1914); // Ink dark warm background

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 1.4, 3.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfff5ea, 1.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(2, 4, 3);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xC2542D, 1.0); // Warm terracotta rim
    rimLight.position.set(-2, 2, -2);
    scene.add(rimLight);

    // Avatar Model Hierarchy
    const avatarGroup = new THREE.Group();
    avatarGroup.position.set(0, -0.2, 0);
    scene.add(avatarGroup);

    // Material definitions
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xE8A87C,
      roughness: 0.6,
      metalness: 0.1,
    });
    const hairMat = new THREE.MeshStandardMaterial({
      color: 0x2A1B14,
      roughness: 0.8,
    });
    const clothMat = new THREE.MeshStandardMaterial({
      color: 0x1F5F4A, // Deep spruce green tunic
      roughness: 0.7,
    });
    const jointMat = new THREE.MeshStandardMaterial({
      color: 0xC2542D, // Terracotta joint markers
      roughness: 0.4,
    });

    // Torso
    const torsoGeo = new THREE.CylinderGeometry(0.38, 0.32, 0.85, 16);
    const torso = new THREE.Mesh(torsoGeo, clothMat);
    torso.position.y = 1.0;
    torso.castShadow = true;
    avatarGroup.add(torso);

    // Collar detail
    const collarGeo = new THREE.TorusGeometry(0.22, 0.04, 8, 24);
    const collar = new THREE.Mesh(collarGeo, skinMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.42;
    avatarGroup.add(collar);

    // Neck
    const neckGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.22, 16);
    const neck = new THREE.Mesh(neckGeo, skinMat);
    neck.position.y = 1.48;
    avatarGroup.add(neck);

    // Head
    const headGeo = new THREE.SphereGeometry(0.24, 24, 24);
    headGeo.scale(1, 1.15, 0.95);
    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.76;
    head.castShadow = true;
    avatarGroup.add(head);
    headRef.current = head;

    // Hair
    const hairGeo = new THREE.SphereGeometry(0.25, 16, 16);
    hairGeo.scale(1.02, 0.9, 1.05);
    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.set(0, 1.86, -0.04);
    avatarGroup.add(hair);

    // Right Arm Group (Signer's Right)
    const rightArm = new THREE.Group();
    rightArm.position.set(0.46, 1.35, 0);
    avatarGroup.add(rightArm);
    rightArmRef.current = rightArm;

    const rShoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), jointMat);
    rightArm.add(rShoulderJoint);

    const rUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.38, 12), clothMat);
    rUpperArm.position.set(0.05, -0.19, 0);
    rightArm.add(rUpperArm);

    const rElbow = new THREE.Group();
    rElbow.position.set(0.08, -0.38, 0);
    rightArm.add(rElbow);

    const rElbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), jointMat);
    rElbow.add(rElbowJoint);

    const rForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.35, 12), skinMat);
    rForearm.position.set(0, -0.18, 0);
    rElbow.add(rForearm);

    // Right Hand
    const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04), skinMat);
    rHand.position.set(0, -0.38, 0);
    rElbow.add(rHand);

    // Left Arm Group (Signer's Left)
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.46, 1.35, 0);
    avatarGroup.add(leftArm);
    leftArmRef.current = leftArm;

    const lShoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), jointMat);
    leftArm.add(lShoulderJoint);

    const lUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.38, 12), clothMat);
    lUpperArm.position.set(-0.05, -0.19, 0);
    leftArm.add(lUpperArm);

    const lElbow = new THREE.Group();
    lElbow.position.set(-0.08, -0.38, 0);
    leftArm.add(lElbow);

    const lElbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), jointMat);
    lElbow.add(lElbowJoint);

    const lForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.35, 12), skinMat);
    lForearm.position.set(0, -0.18, 0);
    lElbow.add(lForearm);

    // Left Hand
    const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 0.04), skinMat);
    lHand.position.set(0, -0.38, 0);
    lElbow.add(lHand);

    // Animation Loop
    let clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime() * speed;

      if (isPlaying) {
        // Natural subtle breathing
        torso.scale.y = 1 + Math.sin(elapsed * 2) * 0.015;

        // Head tracking gesture rhythm
        if (headRef.current) {
          headRef.current.rotation.y = Math.sin(elapsed * 1.5) * 0.08;
          headRef.current.rotation.x = Math.sin(elapsed * 2.5) * 0.05;
        }

        // ISL Phrase kinematics
        if (currentGesture.toLowerCase().includes("namaskara") || currentGesture.toLowerCase().includes("hello")) {
          // Namaskara / Anjali Mudra: Both hands joined at chest level
          const t = Math.sin(elapsed * 3);
          rightArm.rotation.z = -0.7 + t * 0.1;
          rightArm.rotation.x = 0.5 + t * 0.15;
          rElbow.rotation.x = -1.2 + t * 0.2;
          rElbow.rotation.z = -0.4;

          leftArm.rotation.z = 0.7 - t * 0.1;
          leftArm.rotation.x = 0.5 + t * 0.15;
          lElbow.rotation.x = -1.2 + t * 0.2;
          lElbow.rotation.z = 0.4;
        } else if (currentGesture.toLowerCase().includes("aadhaar") || currentGesture.toLowerCase().includes("id")) {
          // Card presentation gesture
          rightArm.rotation.x = 0.8 + Math.sin(elapsed * 2.5) * 0.2;
          rightArm.rotation.z = -0.4;
          rElbow.rotation.x = -1.4;
          leftArm.rotation.x = 0.2;
          leftArm.rotation.z = 0.3;
        } else if (currentGesture.toLowerCase().includes("pension") || currentGesture.toLowerCase().includes("welfare")) {
          // Circular giving / protection sign
          const angle = elapsed * 2.5;
          rightArm.rotation.x = 0.6 + Math.cos(angle) * 0.3;
          rightArm.rotation.y = Math.sin(angle) * 0.2;
          rElbow.rotation.x = -1.0 + Math.sin(angle) * 0.2;
          leftArm.rotation.x = 0.6 - Math.cos(angle) * 0.3;
          lElbow.rotation.x = -1.0;
        } else {
          // General active conversational signing
          const t = elapsed * 3;
          rightArm.rotation.x = 0.7 + Math.sin(t) * 0.4;
          rightArm.rotation.y = Math.cos(t * 0.8) * 0.3;
          rElbow.rotation.x = -1.1 + Math.sin(t * 1.2) * 0.3;

          leftArm.rotation.x = 0.5 + Math.cos(t) * 0.3;
          leftArm.rotation.y = -Math.sin(t * 0.8) * 0.2;
          lElbow.rotation.x = -0.9 + Math.cos(t * 1.1) * 0.2;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      renderer.dispose();
      if (container) container.innerHTML = "";
    };
  }, [isPlaying, currentGesture, speed]);

  const presetGestures = [
    { label: "Namaskara (Greeting)", val: "Namaskara" },
    { label: "Aadhaar Card", val: "Aadhaar Card" },
    { label: "Pension Scheme", val: "Pension Scheme" },
    { label: "Bus Pass / Transit", val: "Bus Pass Transit" },
    { label: "Complaint Lodged", val: "Complaint Lodged" },
  ];

  return (
    <div className="bg-canvas border border-warm rounded-2xl overflow-hidden shadow-sm" role="region" aria-label="3D Sign Language Avatar Interface">
      <div className="bg-ink text-white px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-terracotta" aria-hidden="true" />
          <h3 className="font-serif text-base font-semibold">3D Indian Sign Language Avatar</h3>
        </div>
        <span className="text-xs bg-emerald-900/60 text-emerald-300 px-2 py-0.5 rounded-full border border-emerald-700/60 font-mono">
          WebGL / Three.js
        </span>
      </div>

      <div className="relative">
        {/* WebGL Canvas */}
        <div ref={mountRef} className="w-full h-[280px] cursor-grab active:cursor-grabbing bg-ink" />

        {/* Live caption overlay */}
        <div className="absolute bottom-2 left-2 right-2 bg-ink/90 backdrop-blur-xs text-white px-3 py-2 rounded-lg border border-warm/20 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            <span>Signing: <strong>{currentGesture}</strong></span>
          </div>
          <span className="text-[11px] text-warm font-mono">Continuous ISL Grammar</span>
        </div>
      </div>

      {/* Control Bar */}
      <div className="p-4 bg-warm-light space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className="p-2 rounded-lg bg-surface border border-warm text-ink hover:bg-canvas transition-colors focus:ring-2 focus:ring-terracotta"
              aria-label={isPlaying ? "Pause 3D sign animation" : "Play 3D sign animation"}
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={() => {
                setIsPlaying(false);
                setTimeout(() => setIsPlaying(true), 50);
              }}
              className="p-2 rounded-lg bg-surface border border-warm text-ink hover:bg-canvas transition-colors focus:ring-2 focus:ring-terracotta"
              aria-label="Replay current gesture"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <span>Speed:</span>
            {[0.75, 1, 1.25].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-2 py-1 rounded text-xs font-mono font-medium transition-colors ${
                  speed === s ? "bg-ink text-white" : "bg-surface border border-warm text-ink"
                }`}
                aria-pressed={speed === s}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Quick Gesture Selectors */}
        <div>
          <label className="block text-xs font-semibold text-ink-muted mb-1.5">
            Switch ISL Output Phrase:
          </label>
          <div className="flex flex-wrap gap-1.5">
            {presetGestures.map((g) => (
              <button
                key={g.val}
                onClick={() => setCurrentGesture(g.val)}
                className={`text-xs px-2.5 py-1.5 rounded-lg border transition-all ${
                  currentGesture === g.val
                    ? "bg-terracotta text-white border-terracotta font-medium shadow-xs"
                    : "bg-surface text-ink border-warm hover:border-ink-muted"
                }`}
                aria-pressed={currentGesture === g.val}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
