import { chromium } from "playwright";
import path from "path";
import fs from "fs";
import http from "http";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.join(__dirname, "..", "dist");
const screenshotDir = path.join(__dirname, "..", "screenshots");
fs.mkdirSync(screenshotDir, { recursive: true });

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
      let filePath = path.join(root, req.url?.split("?")[0] === "/" ? "/index.html" : req.url?.split("?")[0] || "/index.html");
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

    server.listen(0, () => resolve(server));
  });
}

const portals = [
  { id: "audit-portal-01", name: "portal01" },
  { id: "audit-portal-03", name: "portal03" },
];

const viewports = [
  { name: "desktop", width: 1920, height: 1080 },
  { name: "mobile", width: 390, height: 844 },
];

async function run() {
  const server = await createServer(distDir);
  const addr = server.address() as { port: number };
  const baseUrl = `http://localhost:${addr.port}`;
  console.log(`Frontend server running at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });

  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
    });
    const page = await context.newPage();

    for (const portal of portals) {
      const url = `${baseUrl}/remediation?audit_id=${portal.id}`;
      console.log(`Navigating to ${url} at ${vp.width}x${vp.height}...`);
      await page.goto(url, { waitUntil: "networkidle", timeout: 15000 });

      // Wait for real data cards to render
      await page.waitForSelector("text=Violation Remediations", { timeout: 10000 });
      await page.waitForTimeout(1000); // Allow styles and icons to settle

      const filename = `remediation-real-${portal.name}-${vp.name}-${vp.width}x${vp.height}.png`;
      const outPath = path.join(screenshotDir, filename);
      await page.screenshot({ path: outPath, fullPage: true });
      const stats = fs.statSync(outPath);
      console.log(`✓ Saved ${filename} (${stats.size} bytes)`);

      // Verify page has real content
      const cardCount = await page.locator(".rounded-2xl.border-2").count();
      const hasContrast = (await page.locator("text=Deterministic Color Contrast").count()) > 0;
      const hasHumanReview = (await page.locator("text=Needs human review").count()) > 0;
      console.log(`  Cards: ${cardCount}, Has Contrast section: ${hasContrast}, Has Human Review badge: ${hasHumanReview}`);
    }

    await context.close();
  }

  await browser.close();
  server.close();
  console.log("All real-data screenshots captured successfully!");
}

run().catch((err) => {
  console.error("Screenshot error:", err);
  process.exit(1);
});
