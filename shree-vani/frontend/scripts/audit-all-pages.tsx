import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { JSDOM } from "jsdom";
import axe from "axe-core";

// Import pages
import { Landing } from "../src/pages/Landing";
import { Dashboard } from "../src/pages/Dashboard";
import { Auditor } from "../src/pages/Auditor";
import { Remediation } from "../src/pages/Remediation";
import { Assistant } from "../src/pages/Assistant";
import { Scorecard } from "../src/pages/Scorecard";
import { Reports } from "../src/pages/Reports";
import { Settings } from "../src/pages/Settings";
import { About } from "../src/pages/About";
import { Navbar } from "../src/components/layout/Navbar";
import { Footer } from "../src/components/layout/Footer";

const pages = [
  { name: "Landing", component: <Landing /> },
  { name: "Dashboard", component: <Dashboard /> },
  { name: "Auditor", component: <Auditor /> },
  { name: "Remediation", component: <Remediation /> },
  { name: "Assistant", component: <Assistant /> },
  { name: "Scorecard", component: <Scorecard /> },
  { name: "Reports", component: <Reports /> },
  { name: "About", component: <About /> },
  {
    name: "Settings",
    component: (
      <Settings
        highContrast={false}
        onToggleHighContrast={() => {}}
        fontSize="normal"
        onChangeFontSize={() => {}}
        isDark={false}
        onToggleDark={() => {}}
        language="en"
        onChangeLanguage={() => {}}
      />
    ),
  },
];

async function runAudit() {
  let totalViolations = 0;

  for (const page of pages) {
    const titleStr = `${page.name} - Digital Accessibility and Evaluation of Public Websites`;
    const htmlContent = renderToString(
      <MemoryRouter>
        <html lang="en">
          <head>
            <title>{titleStr}</title>
          </head>
          <body>
            <Navbar
              highContrast={false}
              onToggleHighContrast={() => {}}
              fontSize="normal"
              onChangeFontSize={() => {}}
              isDark={false}
              onToggleDark={() => {}}
              language="en"
              onChangeLanguage={() => {}}
            />
            <main id="main-content">
              {page.component}
            </main>
            <Footer />
          </body>
        </html>
      </MemoryRouter>
    );

    const dom = new JSDOM(`<!DOCTYPE html>${htmlContent}`);
    const results = await axe.run(dom.window.document.documentElement, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });

    console.log(`\n========================================`);
    console.log(`Page: ${page.name}`);
    console.log(`Violations: ${results.violations.length} | Passes: ${results.passes.length}`);

    if (results.violations.length > 0) {
      totalViolations += results.violations.length;
      results.violations.forEach((v, idx) => {
        console.log(`  [${idx + 1}] Rule: ${v.id} (${v.impact?.toUpperCase()})`);
        console.log(`      Description: ${v.description}`);
        console.log(`      Help: ${v.help} (${v.helpUrl})`);
        v.nodes.forEach((n, nIdx) => {
          console.log(`      Node [${nIdx + 1}]: ${n.target.join(", ")}`);
          console.log(`      HTML: ${n.html.substring(0, 120)}...`);
          console.log(`      Failure: ${n.failureSummary}`);
        });
      });
    }
  }

  console.log(`\n========================================`);
  console.log(`Total Accessibility Violations Across All ${pages.length} Pages: ${totalViolations}`);
  if (totalViolations > 0) {
    process.exit(1);
  }
}

runAudit().catch((err) => {
  console.error("Audit script failed:", err);
  process.exit(1);
});
