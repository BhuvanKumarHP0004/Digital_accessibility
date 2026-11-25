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
import { useAnnounce } from "../ui/LiveAnnouncer";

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
  const { announce } = useAnnounce();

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
    normal: "Font: 18px",
    large: "Font: 20px",
    xlarge: "Font: 22px",
  };

  const handleSkipClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const mainEl = document.getElementById("main-content");
    if (mainEl) {
      mainEl.tabIndex = -1;
      mainEl.focus();
      mainEl.scrollIntoView({ behavior: "smooth" });
      announce("Navigated directly to main content");
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-surface/95 dark:bg-surface-dark/95 backdrop-blur-md border-b-2 border-borderfriendly dark:border-borderfriendly-dark shadow-sm">
      {/* Skip to Main Content Link (WCAG 2.4.1 Bypass Blocks) */}
      <a
        href="#main-content"
        onClick={handleSkipClick}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-5 focus:py-3 focus:bg-peepal-500 focus:text-white focus:rounded-friendly focus:shadow-warm font-bold text-base border-2 border-white"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          {/* Logo & Brand Topic with Institutional Badges */}
          <Link
            to="/"
            aria-label="Digital Accessibility and Evaluation of Public Websites - Home"
            className="flex items-center gap-3 text-ink dark:text-ink-dark focus:rounded-friendly shrink-0"
          >
            <div className="flex items-center gap-1.5 shrink-0 bg-surface dark:bg-surface-dark p-1 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark shadow-xs">
              <img
                src="/assets/navkis-logo.png"
                alt="Navkis College of Engineering, Hassan Logo"
                className="w-9 h-9 object-contain"
              />
              <img
                src="/assets/vtu-logo.jpg"
                alt="VTU Belagavi Logo"
                className="w-9 h-9 object-contain rounded-full"
              />
            </div>
            <div className="leading-tight text-left">
              <span className="font-fraunces text-lg sm:text-xl font-bold tracking-tight block text-ink dark:text-ink-dark">
                Digital Accessibility
              </span>
              <span className="text-xs sm:text-sm font-semibold text-peepal-600 dark:text-peepal-100 tracking-normal block">
                Evaluation of Public Websites
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-1.5 overflow-x-auto py-1"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-2 rounded-friendly text-sm font-semibold transition-colors duration-150 whitespace-nowrap touch-target",
                    isActive
                      ? "bg-softfill dark:bg-softfill-dark text-peepal-500 dark:text-peepal-100 border border-borderfriendly dark:border-borderfriendly-dark shadow-sm"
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
              type="button"
              onClick={() => {
                onCycleFontSize();
                const nextSize = fontSize === "normal" ? "20px" : fontSize === "large" ? "22px" : "18px";
                announce(`Base font size changed to ${nextSize}`);
              }}
              aria-label={`Cycle font size. Currently ${fontSizeLabels[fontSize]}`}
              title="Adjust Font Size"
              className="px-3 py-2 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target flex items-center gap-1.5 text-sm font-bold cursor-pointer"
            >
              <Type className="w-4 h-4" aria-hidden="true" />
              <span>{fontSizeLabels[fontSize]}</span>
            </button>

            {/* High Contrast Toggle */}
            <button
              type="button"
              onClick={() => {
                onToggleHighContrast();
                announce(highContrast ? "High contrast disabled" : "High contrast enabled (WCAG AAA)");
              }}
              role="switch"
              aria-checked={highContrast}
              aria-label="High contrast mode"
              title="Toggle High Contrast Mode"
              className={cn(
                "px-3 py-2 rounded-friendly border text-sm font-bold touch-target flex items-center gap-1.5 cursor-pointer",
                highContrast
                  ? "bg-black text-white border-black"
                  : "bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark border-borderfriendly dark:border-borderfriendly-dark hover:bg-surface-hover"
              )}
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
              <span>{highContrast ? "AAA ON" : "Contrast"}</span>
            </button>

            {/* Warm Theme Toggle */}
            <button
              type="button"
              onClick={() => {
                onToggleDark();
                announce(isDark ? "Switched to warm light mode" : "Switched to warm dark mode");
              }}
              role="switch"
              aria-checked={isDark}
              aria-label="Dark mode"
              title="Toggle Theme"
              className="p-2.5 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target flex items-center cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-5 h-5 text-marigold" aria-hidden="true" />
              ) : (
                <Moon className="w-5 h-5 text-ink-muted" aria-hidden="true" />
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              className="lg:hidden p-2.5 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover touch-target"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" aria-hidden="true" />
              ) : (
                <Menu className="w-6 h-6" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <nav
            id="mobile-navigation-menu"
            aria-label="Mobile Navigation"
            className="lg:hidden py-4 border-t-2 border-borderfriendly dark:border-borderfriendly-dark space-y-1.5"
          >
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-friendly text-base font-semibold touch-target",
                    isActive
                      ? "bg-peepal-500 text-white shadow-warm"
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
