import React from "react";
import { cn } from "../../lib/utils";
import { AlertCircle, CheckCircle, Info } from "lucide-react";

interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "info" | "warning" | "error" | "success";
  title?: string;
  children: React.ReactNode;
}

export const Alert: React.FC<AlertProps> = ({
  variant = "info",
  title,
  children,
  className,
  ...props
}) => {
  const styles = {
    info: "bg-softfill text-ink border-peepal-500",
    warning: "bg-amber-50 text-amber-950 border-amber-600",
    error: "bg-red-50 text-red-950 border-terracotta",
    success: "bg-emerald-50 text-emerald-950 border-peepal-500",
  };

  const icons = {
    info: <Info className="w-5 h-5 text-peepal-500 shrink-0 mt-0.5" aria-hidden="true" />,
    warning: <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />,
    error: <AlertCircle className="w-5 h-5 text-terracotta shrink-0 mt-0.5" aria-hidden="true" />,
    success: <CheckCircle className="w-5 h-5 text-peepal-500 shrink-0 mt-0.5" aria-hidden="true" />,
  };

  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 p-4 rounded-friendly border-2",
        styles[variant],
        className
      )}
      {...props}
    >
      {icons[variant]}
      <div className="flex-1 space-y-1">
        {title && <h4 className="font-bold text-base">{title}</h4>}
        <div className="text-sm leading-relaxed">{children}</div>
      </div>
    </div>
  );
};
