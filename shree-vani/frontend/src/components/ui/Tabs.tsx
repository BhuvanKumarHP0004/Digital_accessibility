import React from "react";
import { cn } from "../../lib/utils";

interface TabItem {
  id: string;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  return (
    <div
      role="tablist"
      aria-label="Content sections"
      className={cn(
        "flex flex-wrap gap-2 p-1.5 bg-softfill dark:bg-softfill-dark rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark",
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`panel-${tab.id}`}
            id={`tab-${tab.id}`}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-friendly text-base font-semibold transition-all duration-150 touch-target cursor-pointer",
              isActive
                ? "bg-surface dark:bg-surface-dark text-peepal-500 dark:text-peepal-100 shadow-warm border-2 border-peepal-500"
                : "text-ink-muted dark:text-ink-light hover:text-ink dark:hover:text-ink-dark border-2 border-transparent"
            )}
          >
            {Icon && <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />}
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};
