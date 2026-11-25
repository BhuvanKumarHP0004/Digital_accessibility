import React from "react";
import { cn } from "../../lib/utils";

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  description?: string;
  error?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  id,
  label,
  description,
  error,
  className,
  ...props
}) => {
  const descId = description ? `${id}-desc` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="space-y-1.5 text-left">
      <label
        htmlFor={id}
        className="block font-semibold text-base text-ink dark:text-ink-dark"
      >
        {label}
      </label>
      {description && (
        <p id={descId} className="text-sm text-ink-muted dark:text-ink-light">
          {description}
        </p>
      )}
      <input
        id={id}
        aria-describedby={
          [descId, errorId].filter(Boolean).join(" ") || undefined
        }
        aria-invalid={!!error}
        className={cn(
          "w-full px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark text-ink dark:text-ink-dark border-2 text-base transition-colors touch-target focus:border-peepal-500",
          error
            ? "border-terracotta focus:border-terracotta"
            : "border-borderfriendly dark:border-borderfriendly-dark",
          className
        )}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-terracotta">
          {error}
        </p>
      )}
    </div>
  );
};
