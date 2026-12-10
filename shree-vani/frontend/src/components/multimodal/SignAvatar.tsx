import React, { useEffect, useRef, useState, useCallback } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Info,
  CheckCircle2,
  Volume2,
  Sliders,
  Bot,
  User,
} from "lucide-react";
import { cn } from "../../lib/utils";
import {
  words,
  alphabets,
  defaultPose,
  SIGNKIT_MODELS,
  type SignKitRef,
} from "../../lib/isl/signkit";

interface SignAvatarProps {
  phrase?: string;
  textToSign?: string;
  autoPlay?: boolean;
  className?: string;
}

export const SignAvatar: React.FC<SignAvatarProps> = ({
  phrase = "Namaskara",
  textToSign,
  autoPlay = true,
  className = "",
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Sign-Kit State & Configuration
  const [selectedBot, setSelectedBot] = useState<"ybot" | "xbot">("ybot");
  const [modelLoading, setModelLoading] = useState<boolean>(true);
  const [currentDisplayWord, setCurrentDisplayWord] = useState<string>("");
  const [isPlaying, setIsPlaying] = useState<boolean>(autoPlay);
  const [speed, setSpeed] = useState<number>(0.18);
  const [pause, setPause] = useState<number>(350);
  const [webglSupported, setWebglSupported] = useState<boolean>(true);
  const [showControls, setShowControls] = useState<boolean>(false);

  // SignKit Component Ref (Three.js state & animation queue)
  const signRef = useRef<SignKitRef>({
    animations: [],
    characters: [],
    flag: false,
    pending: false,
    animate: () => {},
  });

  const speedRef = useRef<number>(speed);
  const pauseRef = useRef<number>(pause);
  const isPlayingRef = useRef<boolean>(isPlaying);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    pauseRef.current = pause;
  }, [pause]);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Three.js Mount Setup with Sign-Kit Prototype
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement("canvas");
      const gl = testCanvas.getContext("webgl") || testCanvas.getContext("experimental-webgl");
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch {
      setWebglSupported(false);
      return;
    }

    const ref = signRef.current;
    ref.flag = false;
    ref.pending = false;
    ref.animations = [];
    ref.characters = [];

    const width = container.clientWidth || 380;
    const height = 340;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xF9F6F0); // Warm paper background
    ref.scene = scene;

    // 2. Camera: Positioned to frame upper body, chest, head, and hands
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 1000);
    camera.position.set(0, 1.40, 1.75);
    camera.lookAt(0, 1.30, 0);
    ref.camera = camera;

    // 3. Renderer with antialiasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);
    ref.renderer = renderer;

    // 4. Lighting matching Sign-Kit prototype with added rim
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    const spotLight = new THREE.SpotLight(0xffffff, 2.0);
    spotLight.position.set(0, 5, 5);
    scene.add(spotLight);

    const rimLight = new THREE.DirectionalLight(0xC2542D, 0.8); // Terracotta rim for accessibility
    rimLight.position.set(-2, 3, -2);
    scene.add(rimLight);

    // 5. Sign-Kit Frame Animation Loop
    ref.animate = () => {
      if (!ref.animations || ref.animations.length === 0) {
        ref.pending = false;
        return;
      }

      requestAnimationFrame(ref.animate);

      if (!isPlayingRef.current) {
        renderer.render(scene, camera);
        return;
      }

      if (ref.animations[0] && ref.animations[0].length) {
        if (!ref.flag) {
          if (ref.animations[0][0] === "add-text") {
            const token = ref.animations[0][1];
            setCurrentDisplayWord(token.trim());
            ref.animations.shift();
          } else {
            const currentSpeed = speedRef.current;
            for (let i = 0; i < ref.animations[0].length; ) {
              const [boneName, action, axis, limit, sign] = ref.animations[0][i];
              const boneObj = ref.avatar?.getObjectByName(boneName);
              if (!boneObj) {
                i++;
                continue;
              }

              if (sign === "+" && boneObj[action][axis] < limit) {
                boneObj[action][axis] += currentSpeed;
                boneObj[action][axis] = Math.min(boneObj[action][axis], limit);
                i++;
              } else if (sign === "-" && boneObj[action][axis] > limit) {
                boneObj[action][axis] -= currentSpeed;
                boneObj[action][axis] = Math.max(boneObj[action][axis], limit);
                i++;
              } else {
                ref.animations[0].splice(i, 1);
              }
            }
          }
        }
      } else {
        ref.flag = true;
        setTimeout(() => {
          ref.flag = false;
        }, pauseRef.current);
        ref.animations.shift();
      }

      renderer.render(scene, camera);
    };

    // 6. Load Sign-Kit GLB Model (ybot or xbot)
    setModelLoading(true);
    const modelUrl = SIGNKIT_MODELS[selectedBot].glbPath;
    const loader = new GLTFLoader();

    loader.load(
      modelUrl,
      (gltf) => {
        gltf.scene.traverse((child: any) => {
          if (child.type === "SkinnedMesh") {
            child.frustumCulled = false;
            child.castShadow = true;
            child.receiveShadow = true;

            // Apply high-contrast accessibility colors so fingers and joints never blend with torso
            const geometry = child.geometry;
            const skinIndices = geometry.attributes.skinIndex;
            const skinWeights = geometry.attributes.skinWeight;

            if (skinIndices && skinWeights) {
              const count = geometry.attributes.position.count;
              const colors = new Float32Array(count * 3);

              // Hand joints in ybot/xbot armature:
              // Left hand bones: [12, 13..32]
              // Right hand bones: [36, 37..56]
              const handJoints = new Set([
                12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32,
                36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56
              ]);

              // Color definition:
              // Hands/Fingers: Vibrant warm marigold/peach (#FFCC66 - [1.0, 0.80, 0.40])
              // Body/Torso: Slate deep navy/teal (#1E293B - [0.12, 0.16, 0.23])
              // Joints: Distinct dark bronze (#334155 - [0.20, 0.25, 0.33])
              const isJoints = child.name.includes("Joints");

              for (let i = 0; i < count; i++) {
                let handWeight = 0;
                for (let j = 0; j < 4; j++) {
                  const jointIdx = skinIndices.getComponent(i, j);
                  const weight = skinWeights.getComponent(i, j);
                  if (handJoints.has(jointIdx)) {
                    handWeight += weight;
                  }
                }

                if (handWeight > 0.15) {
                  // Hand and finger vertices - bright high-contrast color
                  if (isJoints) {
                    // Finger joints - distinct terracotta accent for knuckle articulation
                    colors[i * 3] = 0.85;     // R
                    colors[i * 3 + 1] = 0.35; // G
                    colors[i * 3 + 2] = 0.15; // B
                  } else {
                    // Hand/finger surface - high visibility warm tone
                    colors[i * 3] = 0.98;     // R
                    colors[i * 3 + 1] = 0.82; // G
                    colors[i * 3 + 2] = 0.45; // B
                  }
                } else {
                  // Torso / body / limbs - dark contrasting tone
                  if (isJoints) {
                    colors[i * 3] = 0.10;
                    colors[i * 3 + 1] = 0.13;
                    colors[i * 3 + 2] = 0.18;
                  } else {
                    colors[i * 3] = 0.15;
                    colors[i * 3 + 1] = 0.22;
                    colors[i * 3 + 2] = 0.30;
                  }
                }
              }

              geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

              child.material = new THREE.MeshStandardMaterial({
                vertexColors: true,
                roughness: 0.35,
                metalness: 0.1,
                side: THREE.DoubleSide,
              });
            }
          }
        });

        // Remove old avatar if switching
        if (ref.avatar) {
          scene.remove(ref.avatar);
        }

        ref.avatar = gltf.scene;
        ref.avatar.position.set(0, 0, 0);
        scene.add(ref.avatar);
        setModelLoading(false);

        // Reset to Sign-Kit default neutral pose
        defaultPose(ref);

        // Trigger sign for incoming phrase if ready
        const targetText = (textToSign && textToSign.trim().length > 0) ? textToSign : phrase;
        if (targetText && autoPlay) {
          triggerSignSequence(targetText);
        }
      },
      undefined,
      (err) => {
        console.error("Sign-Kit GLTF load error:", err);
        setModelLoading(false);
      }
    );

    // Handle container resize
    const handleResize = () => {
      if (!container || !ref.renderer || !ref.camera) return;
      const w = container.clientWidth || 380;
      const h = 340;
      ref.camera.aspect = w / h;
      ref.camera.updateProjectionMatrix();
      ref.renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [selectedBot]);

  // Trigger Sign-Kit Animation Sequence for words and letters
  const triggerSignSequence = useCallback((rawText: string) => {
    const ref = signRef.current;
    if (!ref.avatar) return;

    ref.animations = [];
    setCurrentDisplayWord("");
    defaultPose(ref);

    const clean = rawText.toUpperCase().trim();
    if (!clean) return;

    const wordsArr = clean.split(/\s+/);

    for (const w of wordsArr) {
      const cleanWord = w.replace(/[^A-Z]/g, "");
      if (!cleanWord) continue;

      if ((words as any)[cleanWord]) {
        ref.animations.push(["add-text", cleanWord]);
        (words as any)[cleanWord](ref);
      } else {
        // Sign word unit
        ref.animations.push(["add-text", cleanWord]);
        const letters = cleanWord.split("");
        for (let i = 0; i < letters.length; i++) {
          const ch = letters[i];
          if ((alphabets as any)[ch]) {
            (alphabets as any)[ch](ref);
          }
        }
      }
    }

    if (!ref.pending) {
      ref.pending = true;
      ref.animate();
    }
  }, []);

  // Update whenever textToSign or phrase changes (e.g. from Gemini Chatbot)
  useEffect(() => {
    const targetText = (textToSign && textToSign.trim().length > 0) ? textToSign : phrase;
    if (targetText && !modelLoading) {
      setIsPlaying(true);
      triggerSignSequence(targetText);
    }
  }, [textToSign, phrase, modelLoading, triggerSignSequence]);

  const handleReplay = () => {
    const targetText = (textToSign && textToSign.trim().length > 0) ? textToSign : phrase;
    setIsPlaying(true);
    triggerSignSequence(targetText);
  };

  const handleTogglePlay = () => {
    const next = !isPlaying;
    setIsPlaying(next);
    if (next && signRef.current && !signRef.current.pending) {
      signRef.current.pending = true;
      signRef.current.animate();
    }
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-warm bg-paper-card dark:bg-stone-900 shadow-sm overflow-hidden flex flex-col relative",
        className
      )}
      role="region"
      aria-label="3D Indian Sign Language (ISL) Avatar Viewport - Sign-Kit Prototype"
    >
      {/* Viewport Top Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-warm-light/60 dark:bg-stone-800/60 border-b border-warm text-xs">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-semibold text-ink uppercase tracking-wider font-mono">
            3D ISL Sign-Kit Avatar
          </span>
          <span className="px-1.5 py-0.5 rounded bg-terracotta/10 text-terracotta font-mono font-medium text-[10px]">
            {selectedBot.toUpperCase()}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setShowControls(!showControls)}
            className="p-1 rounded text-ink-muted hover:text-ink hover:bg-warm/40 transition-colors"
            title="Sign-Kit Controls & Avatar Selection"
            aria-label="Toggle avatar controls"
          >
            <Sliders className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main 3D Canvas Container */}
      <div className="relative w-full h-[340px] bg-[#F9F6F0] flex items-center justify-center overflow-hidden">
        {!webglSupported ? (
          <div className="p-6 text-center text-ink-muted space-y-2">
            <Info className="w-8 h-8 mx-auto text-terracotta" />
            <p className="text-sm font-semibold">WebGL Not Supported</p>
            <p className="text-xs">Your browser environment does not support WebGL hardware acceleration.</p>
          </div>
        ) : (
          <div ref={mountRef} className="w-full h-full" id="canvas" />
        )}

        {/* Loading Overlay */}
        {modelLoading && (
          <div className="absolute inset-0 bg-[#F9F6F0]/80 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-ink">
            <div className="w-7 h-7 border-3 border-terracotta border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono font-medium text-ink-muted">Loading Sign-Kit 3D Rig ({selectedBot})...</span>
          </div>
        )}

        {/* Active Signing Word Indicator Banner */}
        {currentDisplayWord && (
          <div className="absolute bottom-3 left-3 right-3 pointer-events-none">
            <div className="bg-stone-900/80 backdrop-blur-md text-white px-3 py-1.5 rounded-xl shadow-lg border border-white/10 flex items-center justify-between text-xs">
              <span className="font-mono text-amber-300 font-bold uppercase truncate">
                ISL Sign: {currentDisplayWord}
              </span>
              <span className="text-[10px] text-stone-300 font-mono">Sign-Kit Active</span>
            </div>
          </div>
        )}
      </div>

      {/* Controls Drawer: Avatar selection, Speed, Pause */}
      {showControls && (
        <div className="p-4 bg-warm-light dark:bg-stone-800/90 border-t border-warm text-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-ink uppercase tracking-wider text-[11px]">Select Avatar Model</span>
            <span className="text-[10px] text-ink-muted font-mono">Sign-Kit Mixamo Rig</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setSelectedBot("ybot")}
              className={cn(
                "p-2 rounded-xl border flex items-center gap-2 transition-all text-left",
                selectedBot === "ybot"
                  ? "bg-terracotta/10 border-terracotta text-terracotta font-semibold"
                  : "bg-paper dark:bg-stone-900 border-warm text-ink hover:border-warm-dark"
              )}
            >
              <img src="/models/ybot.png" alt="YBOT Avatar" className="w-8 h-8 rounded-lg object-cover bg-stone-200" />
              <div>
                <div className="text-xs font-bold">YBOT</div>
                <div className="text-[10px] text-ink-muted">Default ISL Rig</div>
              </div>
            </button>

            <button
              onClick={() => setSelectedBot("xbot")}
              className={cn(
                "p-2 rounded-xl border flex items-center gap-2 transition-all text-left",
                selectedBot === "xbot"
                  ? "bg-terracotta/10 border-terracotta text-terracotta font-semibold"
                  : "bg-paper dark:bg-stone-900 border-warm text-ink hover:border-warm-dark"
              )}
            >
              <img src="/models/xbot.png" alt="XBOT Avatar" className="w-8 h-8 rounded-lg object-cover bg-stone-200" />
              <div>
                <div className="text-xs font-bold">XBOT</div>
                <div className="text-[10px] text-ink-muted">Alternate Rig</div>
              </div>
            </button>
          </div>

          {/* Speed & Pause Sliders */}
          <div className="grid grid-cols-2 gap-4 pt-1">
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-ink-muted">
                <span>Speed:</span>
                <span className="font-mono font-bold text-ink">{speed.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="0.30"
                step="0.01"
                value={speed}
                onChange={(e) => setSpeed(parseFloat(e.target.value))}
                className="w-full accent-terracotta cursor-pointer h-1.5 bg-warm rounded-lg"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-ink-muted">
                <span>Pause:</span>
                <span className="font-mono font-bold text-ink">{pause} ms</span>
              </div>
              <input
                type="range"
                min="200"
                max="1500"
                step="50"
                value={pause}
                onChange={(e) => setPause(parseInt(e.target.value, 10))}
                className="w-full accent-terracotta cursor-pointer h-1.5 bg-warm rounded-lg"
              />
            </div>
          </div>
        </div>
      )}

      {/* Viewport Playback Control Bar */}
      <div className="p-3 bg-paper dark:bg-stone-900 border-t border-warm flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={handleTogglePlay}
            disabled={modelLoading}
            className="p-2 rounded-xl bg-terracotta text-white hover:bg-terracotta-hover transition-colors shadow-xs disabled:opacity-50"
            aria-label={isPlaying ? "Pause avatar signing" : "Play avatar signing"}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
          </button>

          <button
            onClick={handleReplay}
            disabled={modelLoading}
            className="p-2 rounded-xl bg-warm-light dark:bg-stone-800 text-ink hover:text-terracotta border border-warm transition-colors disabled:opacity-50"
            aria-label="Replay current sign"
            title="Replay Sign"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="text-right">
          <div className="text-[10px] text-ink-muted font-mono uppercase">Sync Engine</div>
          <div className="text-xs font-semibold text-spruce flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Chatbot &amp; Voice Synced</span>
          </div>
        </div>
      </div>
    </div>
  );
};
