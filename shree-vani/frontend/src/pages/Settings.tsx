import React, { useState } from "react";
import {
  Settings as SettingsIcon,
  Globe,
  Type,
  Eye,
  Sliders,
  Shield,
  Volume2,
  Check,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";

interface SettingsProps {
  highContrast: boolean;
  onToggleHighContrast: () => void;
  fontSize: "normal" | "large" | "xlarge";
  onChangeFontSize: (size: "normal" | "large" | "xlarge") => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Settings: React.FC<SettingsProps> = ({
  highContrast,
  onToggleHighContrast,
  fontSize,
  onChangeFontSize,
  isDark,
  onToggleDark,
}) => {
  const [language, setLanguage] = useState("en");
  const [simpleMode, setSimpleMode] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ttsSpeed, setTtsSpeed] = useState(1.0);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-10 py-6 text-left max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          Accessibility & System Settings
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-1">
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
          <Globe className="w-5 h-5 text-peepal-500" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Interface Language
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { id: "en", label: "English", sub: "Default" },
            { id: "kn", label: "ಕನ್ನಡ (Kannada)", sub: "Regional First" },
            { id: "hi", label: "हिन्दी (Hindi)", sub: "National" },
          ].map((lang) => (
            <button
              key={lang.id}
              onClick={() => setLanguage(lang.id)}
              className={`p-4 rounded-friendly border-2 text-left transition-colors touch-target cursor-pointer ${
                language === lang.id
                  ? "bg-surface dark:bg-surface-dark border-peepal-500 shadow-warm font-bold text-peepal-700 dark:text-peepal-100"
                  : "bg-softfill dark:bg-softfill-dark border-borderfriendly text-ink dark:text-ink-dark hover:bg-surface-hover"
              }`}
            >
              <span className="block text-base">{lang.label}</span>
              <span className="text-xs text-ink-muted">{lang.sub}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Visual & Typography Controls */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
          <Type className="w-5 h-5 text-peepal-500" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Visual & Reading Preferences
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-ink dark:text-ink-dark mb-2">
              Base Font Size (Atkinson Hyperlegible)
            </label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "normal", label: "Normal (18px)" },
                { id: "large", label: "Large (20px)" },
                { id: "xlarge", label: "Extra Large (22px)" },
              ].map((size) => (
                <button
                  key={size.id}
                  onClick={() => onChangeFontSize(size.id as any)}
                  className={`p-3 rounded-friendly border-2 text-center text-sm font-semibold touch-target cursor-pointer ${
                    fontSize === size.id
                      ? "bg-peepal-500 text-white border-peepal-600"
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
              <span className="font-bold text-base block text-ink dark:text-ink-dark">
                High Contrast Mode (WCAG AAA)
              </span>
              <span className="text-xs text-ink-muted">
                Enhances text and border contrast to maximum black & white ratio.
              </span>
            </div>
            <Button
              variant={highContrast ? "primary" : "secondary"}
              size="sm"
              onClick={onToggleHighContrast}
            >
              {highContrast ? "Enabled" : "Disabled"}
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-borderfriendly">
            <div>
              <span className="font-bold text-base block text-ink dark:text-ink-dark">
                Simple Mode
              </span>
              <span className="text-xs text-ink-muted">
                Hides secondary visual panels for a simplified, low-distraction layout.
              </span>
            </div>
            <Button
              variant={simpleMode ? "primary" : "secondary"}
              size="sm"
              onClick={() => setSimpleMode(!simpleMode)}
            >
              {simpleMode ? "Enabled" : "Disabled"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Voice & Privacy Settings */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
          <Shield className="w-5 h-5 text-peepal-500" />
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Privacy & Speech Engine
          </h2>
        </div>

        <div className="space-y-4">
          <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-ink dark:text-ink-dark">Active PII Filter</span>
              <Badge variant="live" label="Always Active" />
            </div>
            <p className="text-xs text-ink-muted leading-relaxed">
              12-digit Aadhaar numbers (<code>\b\d&#123;4&#125;\s?\d&#123;4&#125;\s?\d&#123;4&#125;\b</code>) and 4-6 digit OTPs
              are masked automatically before constructing any assistant prompt or writing logs.
            </p>
          </div>

          <div>
            <label htmlFor="tts-speed" className="block text-sm font-semibold text-ink dark:text-ink-dark mb-1">
              Voice Output Speed ({ttsSpeed}x)
            </label>
            <input
              id="tts-speed"
              type="range"
              min="0.75"
              max="1.5"
              step="0.25"
              value={ttsSpeed}
              onChange={(e) => setTtsSpeed(parseFloat(e.target.value))}
              className="w-full touch-target"
            />
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end pt-4">
        <Button size="lg" onClick={handleSave} className="gap-2">
          <Check className="w-5 h-5" />
          <span>Save Preferences</span>
        </Button>
      </div>
    </div>
  );
};
