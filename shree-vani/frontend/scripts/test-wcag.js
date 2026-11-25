import fs from "fs";
import path from "path";
import { JSDOM } from "jsdom";
import axe from "axe-core";

const distPath = path.resolve("dist/index.html");
const html = fs.readFileSync(distPath, "utf-8");

const dom = new JSDOM(html, {
  runScripts: "dangerously",
  resources: "usable",
});

const { window } = dom;

// Run axe on the initial document
axe.run(window.document.documentElement, {
  runOnly: {
    type: "tag",
    values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"],
  },
})
.then((results) => {
  console.log(`\n=== AXE-CORE WCAG AUDIT SUMMARY ===`);
  console.log(`Violations Found: ${results.violations.length}`);
  console.log(`Passes: ${results.passes.length}`);
  console.log(`Incomplete: ${results.incomplete.length}`);

  if (results.violations.length > 0) {
    console.log(`\n--- DETAILED VIOLATIONS ---`);
    results.violations.forEach((v, idx) => {
      console.log(`\n[${idx + 1}] Rule: ${v.id} (${v.impact?.toUpperCase()})`);
      console.log(`Description: ${v.description}`);
      console.log(`Help: ${v.help} (${v.helpUrl})`);
      v.nodes.forEach((node, nIdx) => {
        console.log(`  Target [${nIdx + 1}]: ${node.target.join(", ")}`);
        console.log(`  HTML: ${node.html}`);
        console.log(`  Failure: ${node.failureSummary}`);
      });
    });
    process.exit(1);
  } else {
    console.log(`\n✓ All axe-core WCAG 2.1/2.2 Level AA checks passed!`);
  }
})
.catch((err) => {
  console.error("Axe audit error:", err);
  process.exit(1);
});
