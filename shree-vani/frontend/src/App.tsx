import React, { useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/layout/Navbar";
import { Footer } from "./components/layout/Footer";
import { Landing } from "./pages/Landing";
import { Dashboard } from "./pages/Dashboard";
import { Auditor } from "./pages/Auditor";
import { Remediation } from "./pages/Remediation";
import { Assistant } from "./pages/Assistant";
import { Scorecard } from "./pages/Scorecard";
import { Reports } from "./pages/Reports";
import { Settings } from "./pages/Settings";
import { About } from "./pages/About";
import { LocalResourceAuditor } from "./pages/LocalResourceAuditor";
import { usePageTitle } from "./lib/usePageTitle";
import { LiveAnnouncerProvider } from "./components/ui/LiveAnnouncer";

const AppContent: React.FC = () => {
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState<"en" | "kn" | "hi">("en");

  // Updates document.title and focuses main landmark on route change (WCAG 2.4.2)
  usePageTitle();

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-150 ${
        isDark ? "dark" : ""
      } ${highContrast ? "high-contrast" : ""} ${
        fontSize === "large" ? "font-size-large" : fontSize === "xlarge" ? "font-size-xlarge" : ""
      } bg-paper dark:bg-paper-dark text-ink dark:text-ink-dark font-jakarta`}
    >
      <Navbar
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast(!highContrast)}
        fontSize={fontSize}
        onChangeFontSize={setFontSize}
        isDark={isDark}
        onToggleDark={() => setIsDark(!isDark)}
        language={language}
        onChangeLanguage={setLanguage}
      />

      <main
        id="main-content"
        className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full outline-none focus:ring-0"
        tabIndex={-1}
        aria-label="Main content"
      >
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/auditor" element={<Auditor />} />
          <Route path="/local-audit" element={<LocalResourceAuditor />} />
          <Route path="/remediation" element={<Remediation />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/scorecard" element={<Scorecard />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/settings"
            element={
              <Settings
                highContrast={highContrast}
                onToggleHighContrast={() => setHighContrast(!highContrast)}
                fontSize={fontSize}
                onChangeFontSize={setFontSize}
                isDark={isDark}
                onToggleDark={() => setIsDark(!isDark)}
                language={language}
                onChangeLanguage={setLanguage}
              />
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LiveAnnouncerProvider>
        <AppContent />
      </LiveAnnouncerProvider>
    </BrowserRouter>
  );
};

export default App;
