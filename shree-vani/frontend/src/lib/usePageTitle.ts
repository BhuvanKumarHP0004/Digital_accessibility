import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const pageTitles: Record<string, string> = {
  "/": "Home - Digital Accessibility and Evaluation of Public Websites",
  "/dashboard": "Dashboard - Digital Accessibility and Evaluation of Public Websites",
  "/auditor": "Website Auditor - Digital Accessibility and Evaluation of Public Websites",
  "/remediation": "Remediation Workspace - Digital Accessibility and Evaluation of Public Websites",
  "/assistant": "Multimodal AI Helpdesk - Digital Accessibility and Evaluation of Public Websites",
  "/scorecard": "Civic Transparency Scorecard - Digital Accessibility and Evaluation of Public Websites",
  "/reports": "Audit Reports - Digital Accessibility and Evaluation of Public Websites",
  "/settings": "Accessibility Settings - Digital Accessibility and Evaluation of Public Websites",
  "/about": "About - Digital Accessibility and Evaluation of Public Websites",
};

export function usePageTitle() {
  const location = useLocation();

  useEffect(() => {
    const title = pageTitles[location.pathname] || "Digital Accessibility and Evaluation of Public Websites";
    document.title = title;

    // Move focus to main landmark on route change for screen reader users
    const mainEl = document.getElementById("main-content");
    if (mainEl) {
      mainEl.focus();
    }
  }, [location.pathname]);
}
