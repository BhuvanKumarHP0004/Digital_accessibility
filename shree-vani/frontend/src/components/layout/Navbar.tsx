import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Sparkles,
  LayoutDashboard,
  Search,
  Wrench,
  Bot,
  BarChart3,
  FileText,
  Settings,
  Menu,
  X,
  Eye,
  Type,
  Sun,
  Moon,
  Accessibility,
} from "lucide-react";
import { cn } from "../../lib/utils";

interface NavbarProps {
  highContrast: boolean;
  onToggleHighContrast: () => void;
  fontSize: "normal" | "large" | "xlarge";
  onCycleFontSize: () => void;
  isDark: boolean;
  onToggleDark: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  highContrast,
  onToggleHighContrast,
  fontSize,
  onCycleFontSize,
  isDark,
  onToggleDark,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { to: "/", label: "Home", icon: Sparkles },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/auditor", label: "Auditor", icon: Search },
    { to: "/remediation", label: "Remediation", icon: Wrench },
    { to: "/assistant", label: "AI Helpdesk", icon: Bot },
    { to: "/scorecard", label: "Scorecards", icon: BarChart3 },
    { to: "/reports", label: "Reports", icon: FileText },
    { to: "/settings", label: "Settings", icon: Settings },
  ];

  const fontSizeLabels = {
    normal: "18px",
    large: "20px",
    xlarge: "22px",
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 dark:bg-surface-dark/95 backdrop-blur-md border-b-2 border-borderfriendly dark:border-borderfriendly-dark shadow-sm">
      {/* Skip to Main Content Link for screen readers & keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-peepal-500 focus:text-white focus:rounded-friendly focus:shadow-warm"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Brand Topic */}
          <Link
            to="/"
            className="flex items-center gap-3 text-ink dark:text-ink-dark focus:rounded-friendly shrink-0"
          >
            <div className="w-11 h-11 rounded-friendly bg-peepal-500 text-white flex items-center justify-center shadow-warm border-2 border-peepal-600 shrink-0">
              <Accessibility className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="leading-tight text-left">
              <span className="font-fraunces text-xl sm:text-2xl font-bold tracking-tight block text-ink dark:text-ink-dark">
                Digital Accessibility
              </span>
              <span className="text-xs font-semibold text-peepal-600 dark:text-peepal-100 tracking-normal block">
                Evaluation of Public Websites
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-1 overflow-x-auto py-1"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-friendly text-sm font-semibold transition-colors duration-150 whitespace-nowrap",
                    isActive
                      ? "bg-softfill dark:bg-softfill-dark text-peepal-500 dark:text-peepal-100 border border-borderfriendly dark:border-borderfriendly-dark"
                      : "text-ink-muted dark:text-ink-light hover:text-ink dark:hover:text-ink-dark hover:bg-softfill/50"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Accessibility Quick Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Font Size Cycle */}
            <button
              onClick={onCycleFontSize}
              aria-label={`Cycle font size. Current: ${fontSize}`}
              title="Adjust Font Size"
              className="px-2.5 py-1.5 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target flex items-center gap-1 text-xs font-bold cursor-pointer"
            >
              <Type className="w-4 h-4" aria-hidden="true" />
              <span>{fontSizeLabels[fontSize]}</span>
            </button>

            {/* High Contrast Toggle */}
            <button
              onClick={onToggleHighContrast}
              aria-label={highContrast ? "Disable High Contrast" : "Enable High Contrast"}
              aria-pressed={highContrast}
              title="Toggle High Contrast Mode"
              className={cn(
                "p-2 rounded-friendly border text-xs font-bold touch-target flex items-center gap-1 cursor-pointer",
                highContrast
                  ? "bg-black text-white border-black"
                  : "bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark border-borderfriendly dark:border-borderfriendly-dark hover:bg-surface-hover"
              )}
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">{highContrast ? "AAA ON" : "Contrast"}</span>
            </button>

            {/* Warm Theme Toggle */}
            <button
              onClick={onToggleDark}
              aria-label={isDark ? "Switch to warm light theme" : "Switch to warm dark theme"}
              title="Toggle Theme"
              className="p-2 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target flex items-center cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-marigold" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4 text-ink-muted" aria-hidden="true" />
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden p-2 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile Navigation"
            className="lg:hidden py-4 border-t-2 border-borderfriendly dark:border-borderfriendly-dark space-y-1"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-friendly text-base font-semibold touch-target",
                    isActive
                      ? "bg-peepal-500 text-white"
                      : "text-ink dark:text-ink-dark hover:bg-softfill dark:hover:bg-softfill-dark"
                  )}
                >
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        )}
      </div>
    </header>
  );
};
