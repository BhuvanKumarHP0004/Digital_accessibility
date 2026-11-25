import React, { createContext, useContext, useState, useCallback } from "react";

interface AnnouncerContextType {
  announce: (message: string) => void;
}

const AnnouncerContext = createContext<AnnouncerContextType>({
  announce: () => {},
});

export const useAnnounce = () => useContext(AnnouncerContext);

export const LiveAnnouncerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [announcement, setAnnouncement] = useState("");

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    // Use requestAnimationFrame to ensure screen readers detect the change
    requestAnimationFrame(() => {
      setAnnouncement(message);
    });
  }, []);

  return (
    <AnnouncerContext.Provider value={{ announce }}>
      {children}
      {/* Screen Reader Live Region (WCAG 4.1.3 Status Messages) */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {announcement}
      </div>
    </AnnouncerContext.Provider>
  );
};
