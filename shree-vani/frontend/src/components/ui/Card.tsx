import React from "react";
import { cn } from "../../lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  highlight?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  highlight = false,
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        "bg-surface dark:bg-surface-dark text-ink dark:text-ink-dark rounded-friendly p-6 shadow-warm border-2 transition-shadow duration-150",
        highlight
          ? "border-peepal-500 shadow-warm-hover"
          : "border-borderfriendly dark:border-borderfriendly-dark hover:shadow-warm-hover",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => (
  <div className={cn("mb-4 flex flex-col space-y-1.5", className)} {...props}>
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className,
  children,
  ...props
}) => (
  <h3
    className={cn(
      "font-fraunces text-2xl font-bold tracking-tight text-ink dark:text-ink-dark",
      className
    )}
    {...props}
  >
    {children}
  </h3>
);

export const CardContent: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  children,
  ...props
}) => <div className={cn("space-y-4", className)} {...props}>{children}</div>;
