import React from "react";
import { cn } from "../../lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "terracotta";
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-semibold transition-colors duration-150 disabled:opacity-50 disabled:pointer-events-none rounded-friendly cursor-pointer touch-target select-none";

  // WCAG 2.2 Criterion 2.5.8 & Section 12A Target: At least 48x48px touch targets
  const sizeStyles = {
    sm: "px-4 py-2 text-sm min-h-[48px] min-w-[48px]",
    md: "px-5 py-2.5 text-base min-h-[48px] min-w-[48px]",
    lg: "px-7 py-3 text-lg min-h-[52px] min-w-[48px]",
  };

  const variantStyles = {
    primary:
      "bg-peepal-500 hover:bg-peepal-600 active:bg-peepal-700 text-white shadow-warm border-2 border-peepal-600",
    secondary:
      "bg-softfill dark:bg-softfill-dark hover:bg-surface-hover text-ink dark:text-ink-dark border-2 border-borderfriendly dark:border-borderfriendly-dark",
    outline:
      "bg-transparent hover:bg-softfill text-peepal-500 dark:text-peepal-100 border-2 border-peepal-500",
    ghost:
      "bg-transparent hover:bg-softfill text-ink dark:text-ink-dark border-2 border-transparent",
    terracotta:
      "bg-terracotta hover:bg-terracotta-hover text-white shadow-warm border-2 border-terracotta-hover",
  };

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
};
