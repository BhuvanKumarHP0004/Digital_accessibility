import React from "react";
import { cn } from "../../lib/utils";
import { AlertCircle, AlertTriangle, Info, CheckCircle2, ShieldCheck, Database, Camera } from "lucide-react";

export type BadgeVariant =
  | "critical"
  | "serious"
  | "moderate"
  | "minor"
  | "demo"
  | "live"
  | "field"
  | "success";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant: BadgeVariant;
  label?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  variant,
  label,
  children,
  className,
  ...props
}) => {
  const configs: Record<
    BadgeVariant,
    { bg: string; border: string; defaultLabel: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    critical: {
      bg: "bg-terracotta-light text-terracotta dark:bg-terracotta/20 dark:text-terracotta",
      border: "border-terracotta",
      defaultLabel: "Critical",
      Icon: AlertCircle,
    },
    serious: {
      bg: "bg-amber-100 text-amber-900 dark:bg-amber-950/40 dark:text-amber-300",
      border: "border-amber-600",
      defaultLabel: "Serious",
      Icon: AlertTriangle,
    },
    moderate: {
      bg: "bg-blue-100 text-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
      border: "border-blue-500",
      defaultLabel: "Moderate",
      Icon: Info,
    },
    minor: {
      bg: "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-300",
      border: "border-stone-400",
      defaultLabel: "Minor",
      Icon: Info,
    },
    demo: {
      bg: "bg-softfill text-ink dark:bg-softfill-dark dark:text-ink-dark",
      border: "border-borderfriendly dark:border-borderfriendly-dark",
      defaultLabel: "DEMO_DATA",
      Icon: Database,
    },
    live: {
      bg: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300",
      border: "border-emerald-600",
      defaultLabel: "LIVE_AUDIT",
      Icon: ShieldCheck,
    },
    field: {
      bg: "bg-yellow-100 text-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-300",
      border: "border-yellow-600",
      defaultLabel: "FIELD_OBSERVATION",
      Icon: Camera,
    },
    success: {
      bg: "bg-peepal-50 text-peepal-700 dark:bg-peepal-900/30 dark:text-peepal-100",
      border: "border-peepal-500",
      defaultLabel: "Compliant",
      Icon: CheckCircle2,
    },
  };

  const { bg, border, defaultLabel, Icon } = configs[variant];
  const displayLabel = label || children || defaultLabel;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold border",
        bg,
        border,
        className
      )}
      {...props}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{displayLabel}</span>
    </span>
  );
};
