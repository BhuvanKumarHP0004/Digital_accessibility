/**
 * Sign-Kit Indian Sign Language (ISL) Avatar Toolkit Interface
 * Ported from /Sign-Kit-An-Avatar-based-ISL-Toolkit/
 */

import * as alphabets from "./alphabets.js";
import * as words from "./words.js";
import { defaultPose } from "./defaultPose.js";

export { alphabets, words, defaultPose };

export interface SignKitRef {
  avatar?: any;
  scene?: any;
  camera?: any;
  renderer?: any;
  animations: any[];
  characters: string[];
  flag: boolean;
  pending: boolean;
  animate: () => void;
}

export const SIGNKIT_MODELS = {
  ybot: {
    id: "ybot",
    name: "YBOT Avatar (Default)",
    glbPath: "/models/ybot.glb",
    picPath: "/models/ybot.png",
  },
  xbot: {
    id: "xbot",
    name: "XBOT Avatar",
    glbPath: "/models/xbot.glb",
    picPath: "/models/xbot.png",
  },
};

/**
 * Enqueue text / sentence into Sign-Kit bone animation sequence.
 * Supports dictionary words (HOME, TIME, PERSON, YOU) and fallback
 * two-handed fingerspelling alphabets (A-Z) from Sign-Kit.
 */
export function queueSignKitAnimation(
  ref: SignKitRef,
  text: string,
  onWordChange?: (word: string) => void
) {
  if (!ref || !ref.avatar) return;

  const cleanText = text.trim().toUpperCase();
  if (!cleanText) return;

  const wordTokens = cleanText.split(/\s+/);

  for (const word of wordTokens) {
    const cleanWord = word.replace(/[^A-Z]/g, "");
    if (!cleanWord) continue;

    if ((words as any)[cleanWord]) {
      ref.animations.push(["add-text", cleanWord + " "]);
      (words as any)[cleanWord](ref);
    } else {
      // Fingerspell letters
      const letters = cleanWord.split("");
      for (let i = 0; i < letters.length; i++) {
        const char = letters[i];
        if ((alphabets as any)[char]) {
          ref.animations.push(["add-text", i === letters.length - 1 ? char + " " : char]);
          (alphabets as any)[char](ref);
        }
      }
    }
  }

  if (!ref.pending) {
    ref.pending = true;
    ref.animate();
  }
}
