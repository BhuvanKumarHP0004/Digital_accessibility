import React, { useState } from "react";
import { Volume2, Play, RefreshCw, CheckCircle, AlertTriangle, ShieldCheck } from "lucide-react";

export const AudioCaptchaPlayer: React.FC = () => {
  const [captchaToken, setCaptchaToken] = useState("7 4 9 2");
  const [userInput, setUserInput] = useState("");
  const [verificationStatus, setVerificationStatus] = useState<"idle" | "success" | "fail">("idle");
  const [isPlaying, setIsPlaying] = useState(false);

  const tokens = ["7 4 9 2", "3 8 1 5", "9 2 6 0", "5 3 7 1"];

  const playAudio = () => {
    setIsPlaying(true);
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      // Read slow, clear digits
      const utterance = new SpeechSynthesisUtterance(`Security Code: ${captchaToken}`);
      utterance.rate = 0.75;
      utterance.pitch = 1.0;
      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsPlaying(false), 2500);
    }
  };

  const refreshCaptcha = () => {
    const next = tokens[(tokens.indexOf(captchaToken) + 1) % tokens.length];
    setCaptchaToken(next);
    setUserInput("");
    setVerificationStatus("idle");
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUser = userInput.replace(/\s+/g, "");
    const cleanToken = captchaToken.replace(/\s+/g, "");
    if (cleanUser === cleanToken) {
      setVerificationStatus("success");
    } else {
      setVerificationStatus("fail");
    }
  };

  return (
    <div className="bg-canvas border border-warm rounded-2xl p-5 shadow-sm" role="region" aria-label="Auditory Alternative Verification Component">
      <div className="flex items-center justify-between pb-3 border-b border-warm mb-4">
        <div className="flex items-center gap-2">
          <Volume2 className="w-5 h-5 text-terracotta" aria-hidden="true" />
          <h4 className="font-serif text-base font-semibold text-ink">
            Auditory CAPTCHA Alternative (WCAG 1.1.1 Non-text Alternative)
          </h4>
        </div>
        <span className="text-xs bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full font-mono flex items-center gap-1 border border-emerald-300 dark:border-emerald-700">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          Remediation Active
        </span>
      </div>

      <p className="text-xs text-ink-muted mb-4">
        Solves the severe accessibility barrier faced by visually impaired citizens (e.g. <strong>Ramesh, 62</strong>) who cannot decipher distorted graphic puzzles without surrendering private credentials to intermediaries.
      </p>

      <div className="bg-warm-light p-4 rounded-xl border border-warm space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={playAudio}
            disabled={isPlaying}
            className="px-4 py-2.5 rounded-xl bg-ink text-white font-medium text-xs flex items-center gap-2 hover:bg-ink-dark transition-colors focus:ring-2 focus:ring-terracotta disabled:opacity-50"
            aria-label="Listen to audio security numbers"
          >
            <Play className={`w-4 h-4 ${isPlaying ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{isPlaying ? "Playing Clear Numbers..." : "Listen to Audio Code"}</span>
          </button>

          <button
            type="button"
            onClick={refreshCaptcha}
            className="p-2.5 rounded-xl bg-surface border border-warm text-ink hover:bg-canvas transition-colors focus:ring-2 focus:ring-terracotta"
            aria-label="Generate new security numbers"
            title="Generate new numbers"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
          </button>

          <span className="text-xs text-ink-muted font-mono" aria-hidden="true">
            Token: {captchaToken}
          </span>
        </div>

        <form onSubmit={handleVerify} className="space-y-3">
          <div>
            <label htmlFor="captcha-input" className="block text-xs font-semibold text-ink mb-1">
              Enter the numbers you heard:
            </label>
            <input
              id="captcha-input"
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="e.g. 7492"
              className="w-full sm:w-64 px-3 py-2 rounded-lg border border-warm bg-surface text-ink text-sm focus:outline-hidden focus:ring-2 focus:ring-terracotta"
              autoComplete="off"
              required
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-spruce text-white font-medium text-xs hover:bg-spruce-dark transition-colors focus:ring-2 focus:ring-terracotta"
            >
              Verify Code
            </button>

            {verificationStatus === "success" && (
              <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5" role="status">
                <CheckCircle className="w-4 h-4" aria-hidden="true" />
                Verified! Autonomous access granted without cyber-café intermediary.
              </span>
            )}
            {verificationStatus === "fail" && (
              <span className="text-xs text-rose-700 dark:text-rose-400 font-semibold flex items-center gap-1.5" role="status">
                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                Incorrect. Click &quot;Listen to Audio Code&quot; and retry.
              </span>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};
