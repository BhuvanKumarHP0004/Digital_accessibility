import React, { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  Search,
  Bot,
  BarChart3,
  FileText,
  FileCode2,
  Settings as SettingsIcon,
  Menu,
  X,
  Eye,
  Type,
  Sun,
  Moon,
  ChevronDown,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { useAnnounce } from "../ui/LiveAnnouncer";

interface NavbarProps {
  highContrast: boolean;
  onToggleHighContrast: () => void;
  fontSize: "normal" | "large" | "xlarge";
  onChangeFontSize: (size: "normal" | "large" | "xlarge") => void;
  isDark: boolean;
  onToggleDark: () => void;
  language: "en" | "kn" | "hi";
  onChangeLanguage: (lang: "en" | "kn" | "hi") => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  highContrast,
  onToggleHighContrast,
  fontSize,
  onChangeFontSize,
  isDark,
  onToggleDark,
  language,
  onChangeLanguage,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [a11yDropdownOpen, setA11yDropdownOpen] = useState(false);
  const location = useLocation();
  const { announce } = useAnnounce();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { to: "/", label: "Home", icon: Home },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/auditor", label: "Audit", icon: Search },
    { to: "/local-audit", label: "Local Audit", icon: FileCode2 },
    { to: "/assistant", label: "AI Assistant", icon: Bot },
    { to: "/scorecard", label: "Scorecard", icon: BarChart3 },
    { to: "/reports", label: "Reports", icon: FileText },
  ];

  const fontSizeLabels: Record<string, string> = {
    normal: "16px",
    large: "18px",
    xlarge: "20px",
  };

  const languageOptions: { id: "en" | "kn" | "hi"; label: string }[] = [
    { id: "en", label: "EN" },
    { id: "kn", label: "ಕನ್ನ" },
    { id: "hi", label: "हिं" },
  ];

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setA11yDropdownOpen(false);
      }
    };
    if (a11yDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [a11yDropdownOpen]);

  // Close dropdown on Escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setA11yDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, []);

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
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-surface-dark/95 backdrop-blur-md border-b-2 border-borderfriendly dark:border-borderfriendly-dark shadow-sm">
      {/* Skip to Main Content Link (WCAG 2.4.1 Bypass Blocks) */}
      <a
        href="#main-content"
        onClick={handleSkipClick}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-5 focus:py-3 focus:bg-peepal-500 focus:text-white focus:rounded-friendly focus:shadow-warm font-bold text-base border-2 border-white"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-18 gap-3">
          {/* Logo & Brand */}
          <Link
            to="/"
            aria-label="Digital Accessibility and Evaluation of Public Websites - Home"
            className="flex items-center gap-3 text-ink dark:text-ink-dark focus:rounded-friendly shrink-0"
          >
            <div className="flex items-center gap-1.5 shrink-0 bg-white dark:bg-surface-dark p-1 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark shadow-xs">
              <img
                src="/assets/navkis-logo.png"
                alt="Navkis College of Engineering, Hassan Logo"
                className="w-8 h-8 object-contain"
              />
              <img
                src="/assets/vtu-logo.jpg"
                alt="VTU Belagavi Logo"
                className="w-8 h-8 object-contain rounded-full"
              />
            </div>
            <div className="leading-tight text-left hidden sm:block">
              <span className="font-fraunces text-base sm:text-lg font-bold tracking-tight block text-ink dark:text-ink-dark">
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
            className="hidden lg:flex items-center gap-1"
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
                    "flex items-center gap-1.5 px-3 py-2 rounded-friendly text-sm font-semibold transition-colors duration-150 whitespace-nowrap",
                    isActive
                      ? "bg-peepal-50 text-peepal-500 dark:text-peepal-100 border border-peepal-500/30 shadow-sm"
                      : "text-ink-muted dark:text-ink-light hover:text-ink dark:hover:text-ink-dark hover:bg-softfill/50"
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right-side controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Language Switcher – always visible */}
            <fieldset className="flex items-center gap-0.5 p-0.5 bg-softfill dark:bg-softfill-dark rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark">
              <legend className="sr-only">Interface language</legend>
              {languageOptions.map((lang) => (
                <button
                  key={lang.id}
                  type="button"
                  role="radio"
                  aria-checked={language === lang.id}
                  aria-label={`Language: ${lang.label}`}
                  onClick={() => {
                    onChangeLanguage(lang.id);
                    announce(`Language changed to ${lang.label}`);
                  }}
                  className={cn(
                    "px-2.5 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer",
                    language === lang.id
                      ? "bg-white dark:bg-surface-dark text-peepal-500 shadow-sm"
                      : "text-ink-muted hover:text-ink"
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </fieldset>

            {/* Accessibility & Settings Dropdown */}
            <div className="relative hidden sm:block" ref={dropdownRef}>
              <button
                type="button"
                aria-expanded={a11yDropdownOpen}
                aria-haspopup="true"
                aria-label="Accessibility and settings"
                onClick={() => setA11yDropdownOpen(!a11yDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover text-sm font-semibold cursor-pointer"
              >
                <Eye className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Settings</span>
                <ChevronDown className={cn("w-3.5 h-3.5 transition-transform", a11yDropdownOpen && "rotate-180")} aria-hidden="true" />
              </button>

              {a11yDropdownOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 bg-white dark:bg-surface-dark rounded-friendly-lg border-2 border-borderfriendly dark:border-borderfriendly-dark shadow-warm-hover p-4 space-y-4 z-50"
                >
                  {/* Text Size */}
                  <div>
                    <span className="block text-xs font-bold text-ink-muted uppercase tracking-wider mb-2">Text Size</span>
                    <div className="flex gap-2">
                      {(["normal", "large", "xlarge"] as const).map((size) => (
                        <button
                          key={size}
                          type="button"
                          role="menuitemradio"
                          aria-checked={fontSize === size}
                          onClick={() => {
                            onChangeFontSize(size);
                            announce(`Font size set to ${fontSizeLabels[size]}`);
                          }}
                          className={cn(
                            "flex-1 py-2 px-3 rounded-friendly text-xs font-bold text-center cursor-pointer border",
                            fontSize === size
                              ? "bg-peepal-500 text-white border-peepal-600"
                              : "bg-softfill dark:bg-softfill-dark text-ink border-borderfriendly hover:bg-surface-hover"
                          )}
                        >
                          {fontSizeLabels[size]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* High Contrast Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink dark:text-ink-dark">High contrast</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={highContrast}
                      onClick={() => {
                        onToggleHighContrast();
                        announce(highContrast ? "High contrast disabled" : "High contrast enabled");
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-friendly text-xs font-bold border cursor-pointer",
                        highContrast
                          ? "bg-black text-white border-black"
                          : "bg-softfill text-ink border-borderfriendly hover:bg-surface-hover"
                      )}
                    >
                      {highContrast ? "ON" : "OFF"}
                    </button>
                  </div>

                  {/* Dark Mode Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink dark:text-ink-dark">Dark mode</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isDark}
                      onClick={() => {
                        onToggleDark();
                        announce(isDark ? "Light mode enabled" : "Dark mode enabled");
                      }}
                      className={cn(
                        "px-3 py-1.5 rounded-friendly text-xs font-bold border cursor-pointer flex items-center gap-1.5",
                        isDark
                          ? "bg-peepal-500 text-white border-peepal-600"
                          : "bg-softfill text-ink border-borderfriendly hover:bg-surface-hover"
                      )}
                    >
                      {isDark ? <Sun className="w-3.5 h-3.5" aria-hidden="true" /> : <Moon className="w-3.5 h-3.5" aria-hidden="true" />}
                      {isDark ? "ON" : "OFF"}
                    </button>
                  </div>

                  {/* Settings Page Link */}
                  <Link
                    to="/settings"
                    onClick={() => setA11yDropdownOpen(false)}
                    className="flex items-center gap-2 text-sm font-semibold text-peepal-500 hover:text-peepal-700 pt-2 border-t border-borderfriendly"
                  >
                    <SettingsIcon className="w-4 h-4" aria-hidden="true" />
                    All settings
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-menu"
              className="lg:hidden p-2.5 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark hover:bg-surface-hover cursor-pointer"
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

            {/* Mobile: settings controls inline */}
            <div className="pt-4 mt-4 border-t border-borderfriendly space-y-3 px-4">
              <span className="text-xs font-bold text-ink-muted uppercase tracking-wider">Settings</span>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Text size</span>
                <div className="flex gap-1">
                  {(["normal", "large", "xlarge"] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => {
                        onChangeFontSize(size);
                        announce(`Font size set to ${fontSizeLabels[size]}`);
                      }}
                      className={cn(
                        "px-2.5 py-1.5 rounded-friendly text-xs font-bold cursor-pointer border",
                        fontSize === size
                          ? "bg-peepal-500 text-white border-peepal-600"
                          : "bg-softfill text-ink border-borderfriendly"
                      )}
                    >
                      {fontSizeLabels[size]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">High contrast</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={highContrast}
                  onClick={() => {
                    onToggleHighContrast();
                    announce(highContrast ? "High contrast disabled" : "High contrast enabled");
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-friendly text-xs font-bold border cursor-pointer",
                    highContrast ? "bg-black text-white border-black" : "bg-softfill text-ink border-borderfriendly"
                  )}
                >
                  {highContrast ? "ON" : "OFF"}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Dark mode</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isDark}
                  onClick={() => {
                    onToggleDark();
                    announce(isDark ? "Light mode enabled" : "Dark mode enabled");
                  }}
                  className={cn(
                    "px-3 py-1.5 rounded-friendly text-xs font-bold border cursor-pointer",
                    isDark ? "bg-peepal-500 text-white border-peepal-600" : "bg-softfill text-ink border-borderfriendly"
                  )}
                >
                  {isDark ? "ON" : "OFF"}
                </button>
              </div>

              <Link
                to="/settings"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2 text-sm font-semibold text-peepal-500 pt-2"
              >
                <SettingsIcon className="w-4 h-4" aria-hidden="true" />
                All settings
              </Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};
