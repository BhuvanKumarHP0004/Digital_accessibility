import React, { useState, useEffect } from "react";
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

export const App: React.FC = () => {
  const [highContrast, setHighContrast] = useState(false);
  const [fontSize, setFontSize] = useState<"normal" | "large" | "xlarge">("normal");
  const [isDark, setIsDark] = useState(false);

  // Cycle Font Size
  const cycleFontSize = () => {
    if (fontSize === "normal") setFontSize("large");
    else if (fontSize === "large") setFontSize("xlarge");
    else setFontSize("normal");
  };

  return (
    <BrowserRouter>
      <div
        className={`min-h-screen flex flex-col transition-colors duration-150 ${
          isDark ? "dark" : ""
        } ${highContrast ? "high-contrast" : ""} ${
          fontSize === "large" ? "font-size-large" : fontSize === "xlarge" ? "font-size-xlarge" : ""
        } bg-paper dark:bg-paper-dark text-ink dark:text-ink-dark font-atkinson`}
      >
        <Navbar
          highContrast={highContrast}
          onToggleHighContrast={() => setHighContrast(!highContrast)}
          fontSize={fontSize}
          onCycleFontSize={cycleFontSize}
          isDark={isDark}
          onToggleDark={() => setIsDark(!isDark)}
        />

        <main id="main-content" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/auditor" element={<Auditor />} />
            <Route path="/remediation" element={<Remediation />} />
            <Route path="/assistant" element={<Assistant />} />
            <Route path="/scorecard" element={<Scorecard />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={
              <Settings
                highContrast={highContrast}
                onToggleHighContrast={() => setHighContrast(!highContrast)}
                fontSize={fontSize}
                onChangeFontSize={setFontSize}
                isDark={isDark}
                onToggleDark={() => setIsDark(!isDark)}
              />
            } />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
};

export default App;
