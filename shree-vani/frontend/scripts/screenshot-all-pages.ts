import { chromium } from "playwright";
import { fileURLToPath } from "url";
import path from "path";
import fs from "fs";
import http from "http";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "..", "dist");
const screenshotDir = path.join(__dirname, "..", "screenshots");
fs.mkdirSync(screenshotDir, { recursive: true });

// Simple static file server for the dist build
function createServer(root: string): Promise<http.Server> {
  return new Promise((resolve) => {
    const mimeTypes: Record<string, string> = {
      ".html": "text/html",
      ".js": "application/javascript",
      ".css": "text/css",
      ".png": "image/png",
      ".jpg": "image/jpeg",
      ".svg": "image/svg+xml",
      ".woff": "font/woff",
      ".woff2": "font/woff2",
    };

    const server = http.createServer((req, res) => {
      let filePath = path.join(root, req.url === "/" ? "/index.html" : req.url || "/index.html");
      
      // For SPA: if file doesn't exist, serve index.html
      if (!fs.existsSync(filePath)) {
        filePath = path.join(root, "index.html");
      }

      const ext = path.extname(filePath);
      const contentType = mimeTypes[ext] || "application/octet-stream";

      try {
        const content = fs.readFileSync(filePath);
        res.writeHead(200, { "Content-Type": contentType });
        res.end(content);
      } catch {
        res.writeHead(404);
        res.end("Not found");
      }
    });

    server.listen(0, () => {
      resolve(server);
    });
  });
}

const pages = [
  { name: "home", path: "/" },
  { name: "dashboard", path: "/dashboard" },
  { name: "audit", path: "/auditor" },
  { name: "assistant", path: "/assistant" },
  { name: "scorecard", path: "/scorecard" },
  { name: "reports", path: "/reports" },
  { name: "about", path: "/about" },
  { name: "settings", path: "/settings" },
  { name: "remediation-portal01", path: "/remediation?audit_id=audit-portal-01" },
  { name: "remediation-portal03", path: "/remediation?audit_id=audit-portal-03" },
  { name: "remediation-portal06", path: "/remediation?audit_id=audit-portal-06" },
];

const viewports = [
  { name: "desktop", width: 1920, height: 1080 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "mobile", width: 390, height: 844 },
];

async function run() {
  const server = await createServer(distDir);
  const addr = server.address() as { port: number };
  const baseUrl = `http://localhost:${addr.port}`;
  console.log(`Static server running at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });
  const issues: string[] = [];

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();

    for (const pg of pages) {
      const url = `${baseUrl}${pg.path}`;
      await page.goto(url, { waitUntil: "load", timeout: 15000 });
      // Wait for React to render
      await page.waitForTimeout(1500);

      const filename = `${pg.name}-${vp.name}-${vp.width}x${vp.height}.png`;
      await page.screenshot({
        path: path.join(screenshotDir, filename),
        fullPage: true,
      });
      console.log(`✓ ${filename}`);

      // Check for horizontal scrollbar
      const hasHScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      if (hasHScroll) {
        const msg = `⚠ HORIZONTAL SCROLL detected on ${pg.name} at ${vp.width}x${vp.height}`;
        console.log(msg);
        issues.push(msg);
      }

      // Check for text clipping (elements wider than viewport)
      const clipped = await page.evaluate(() => {
        const els = document.querySelectorAll("h1, h2, h3, p, span, a, button, li");
        const results: string[] = [];
        els.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.right > window.innerWidth + 2 || rect.left < -2) {
            results.push(`${el.tagName}.${el.className.toString().slice(0, 50)} overflows at x=${Math.round(rect.right)}`);
          }
        });
        return results;
      });
      if (clipped.length > 0) {
        clipped.forEach((c) => {
          const msg = `⚠ CLIPPED: ${pg.name}@${vp.width}: ${c}`;
          console.log(msg);
          issues.push(msg);
        });
      }
    }

    await context.close();
  }

  await browser.close();
  server.close();

  console.log("\n========================================");
  if (issues.length === 0) {
    console.log("✓ No horizontal scrollbars or clipped text detected on any page at any viewport.");
  } else {
    console.log(`Found ${issues.length} visual issues:`);
    issues.forEach((i) => console.log(`  ${i}`));
  }
}

run().catch((err) => {
  console.error("Screenshot script failed:", err);
  process.exit(1);
});
