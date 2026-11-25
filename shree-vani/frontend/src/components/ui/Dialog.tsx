import React, { useEffect } from "react";
import { cn } from "../../lib/utils";
import { X } from "lucide-react";
import { Button } from "./Button";

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <div
        className="relative w-full max-w-lg bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 shadow-warm-hover space-y-4 animate-in fade-in zoom-in-95 duration-150"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="dialog-title" className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              {title}
            </h2>
            {description && (
              <p className="text-sm text-ink-muted dark:text-ink-light mt-1">
                {description}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 text-ink-muted hover:text-ink rounded-full hover:bg-softfill dark:hover:bg-softfill-dark touch-target"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="pt-2">{children}</div>
      </div>
    </div>
  );
};
