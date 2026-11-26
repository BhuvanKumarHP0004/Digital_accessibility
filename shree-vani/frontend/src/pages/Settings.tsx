import React, { useState } from "react";
import {
  Globe,
  Type,
  Shield,
  Check,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

interface SettingsProps {
  highContrast: boolean;
  onToggleHighContrast: () => void;
  fontSize: "normal" | "large" | "xlarge";
  onChangeFontSize: (size: "normal" | "large" | "xlarge") => void;
  isDark: boolean;
  onToggleDark: () => void;
  language: "en" | "kn" | "hi";
  onChangeLanguage: (lang: "en" | "kn" | "hi") => void;
}

export const Settings: React.FC<SettingsProps> = ({
  highContrast,
  onToggleHighContrast,
  fontSize,
  onChangeFontSize,
  language,
  onChangeLanguage,
}) => {
  const [simpleMode, setSimpleMode] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [savedNotice, setSavedNotice] = useState(false);
  const { announce } = useAnnounce();

  const handleSave = () => {
    setSavedNotice(true);
    announce("Accessibility preferences saved successfully.");
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-10 py-8 text-left max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          Accessibility &amp; System Settings
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
          Customize language, visual presentation, voice speeds, and on-device privacy rules.
        </p>
      </div>

      {savedNotice && (
        <Alert variant="success" title="Preferences Saved">
          Your accessibility settings have been applied to this session.
        </Alert>
      )}

      {/* Language Preferences */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
          <Globe className="w-5 h-5 text-peepal-500" aria-hidden="true" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Interface Language
          </h2>
        </div>

        <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <legend className="sr-only">Choose your preferred interface language</legend>
          {[
            { id: "en" as const, label: "English", sub: "Default" },
            { id: "kn" as const, label: "ಕನ್ನಡ (Kannada)", sub: "Regional First" },
            { id: "hi" as const, label: "हिन्दी (Hindi)", sub: "National" },
          ].map((lang) => (
            <button
              key={lang.id}
              type="button"
              role="radio"
              aria-checked={language === lang.id}
              onClick={() => {
                onChangeLanguage(lang.id);
                announce(`Language set to ${lang.label}`);
              }}
              className={`p-4 rounded-friendly border-2 text-left transition-colors touch-target cursor-pointer ${
                language === lang.id
                  ? "bg-white dark:bg-surface-dark border-peepal-500 shadow-warm font-bold text-peepal-700 dark:text-peepal-100"
                  : "bg-softfill dark:bg-softfill-dark border-borderfriendly text-ink dark:text-ink-dark hover:bg-surface-hover"
              }`}
            >
              <span className="block text-base">{lang.label}</span>
              <span className="text-sm text-ink-muted">{lang.sub}</span>
            </button>
          ))}
        </fieldset>
      </Card>

      {/* Visual & Typography Controls */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
          <Type className="w-5 h-5 text-peepal-500" aria-hidden="true" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Visual &amp; Reading Preferences
          </h2>
        </div>

        <div className="space-y-5">
          <div>
            <span id="font-size-label" className="block text-base font-semibold text-ink dark:text-ink-dark mb-2">
              Base Font Size (Plus Jakarta Sans)
            </span>
            <div
              role="radiogroup"
              aria-labelledby="font-size-label"
              className="grid grid-cols-3 gap-3"
            >
              {[
                { id: "normal" as const, label: "Normal (16px)" },
                { id: "large" as const, label: "Large (18px)" },
                { id: "xlarge" as const, label: "Extra Large (20px)" },
              ].map((size) => (
                <button
                  key={size.id}
                  type="button"
                  role="radio"
                  aria-checked={fontSize === size.id}
                  onClick={() => {
                    onChangeFontSize(size.id);
                    announce(`Font size set to ${size.label}`);
                  }}
                  className={`p-3 rounded-friendly border-2 text-center text-sm font-semibold touch-target cursor-pointer ${
                    fontSize === size.id
                      ? "bg-peepal-500 text-white border-peepal-600 shadow-warm"
                      : "bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark border-borderfriendly hover:bg-surface-hover"
                  }`}
                >
                  {size.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-borderfriendly">
            <div>
              <span id="high-contrast-label" className="font-bold text-base block text-ink dark:text-ink-dark">
                High Contrast Mode (WCAG AAA)
              </span>
              <span className="text-sm text-ink-muted">
                Enhances text and border contrast to maximum black &amp; white ratio.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-labelledby="high-contrast-label"
              aria-checked={highContrast}
              onClick={() => {
                onToggleHighContrast();
                announce(highContrast ? "High contrast mode disabled" : "High contrast mode enabled");
              }}
              className={`px-5 py-2.5 rounded-friendly text-sm font-bold border-2 touch-target cursor-pointer transition-colors ${
                highContrast
                  ? "bg-peepal-500 text-white border-peepal-600"
                  : "bg-softfill text-ink border-borderfriendly hover:bg-surface-hover"
              }`}
            >
              {highContrast ? "Enabled" : "Disabled"}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-borderfriendly">
            <div>
              <span id="simple-mode-label" className="font-bold text-base block text-ink dark:text-ink-dark">
                Simple Mode
              </span>
              <span className="text-sm text-ink-muted">
                Hides secondary visual panels for a simplified, low-distraction layout.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-labelledby="simple-mode-label"
              aria-checked={simpleMode}
              onClick={() => {
                setSimpleMode(!simpleMode);
                announce(simpleMode ? "Simple mode disabled" : "Simple mode enabled");
              }}
              className={`px-5 py-2.5 rounded-friendly text-sm font-bold border-2 touch-target cursor-pointer transition-colors ${
                simpleMode
                  ? "bg-peepal-500 text-white border-peepal-600"
                  : "bg-softfill text-ink border-borderfriendly hover:bg-surface-hover"
              }`}
            >
              {simpleMode ? "Enabled" : "Disabled"}
            </button>
          </div>
        </div>
      </Card>

      {/* Voice & Privacy Settings */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
          <Shield className="w-5 h-5 text-peepal-500" aria-hidden="true" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Privacy &amp; Speech Engine
          </h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-ink dark:text-ink-dark">Active PII Filter</span>
              <Badge variant="live" label="Always Active" />
            </div>
            <p className="text-sm text-ink-muted leading-relaxed">
              12-digit Aadhaar numbers and 4–6 digit OTPs are masked automatically before constructing any assistant prompt or writing application logs.
            </p>
          </div>

          <div>
            <label htmlFor="tts-speed" className="block text-base font-semibold text-ink dark:text-ink-dark mb-1">
              Voice Output Speed ({ttsSpeed}x)
            </label>
            <input
              id="tts-speed"
              type="range"
              min="0.75"
              max="1.5"
              step="0.25"
              value={ttsSpeed}
              aria-label="Voice Output Speed"
              aria-valuemin={0.75}
              aria-valuemax={1.5}
              aria-valuenow={ttsSpeed}
              aria-valuetext={`${ttsSpeed} times normal speed`}
              onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
              className="w-full touch-target"
            />
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button size="lg" onClick={handleSave} className="gap-2">
          <Check className="w-5 h-5" aria-hidden="true" />
          <span>Save Preferences</span>
        </Button>
      </div>
    </div>
  );
};
