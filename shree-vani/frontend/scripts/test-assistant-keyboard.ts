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

async function run() {
  const server = await createServer(distDir);
  const addr = server.address() as { port: number };
  const baseUrl = `http://localhost:${addr.port}`;
  console.log(`Frontend running at ${baseUrl}`);

  const browser = await chromium.launch({ headless: true });

  // Test 1: Desktop Keyboard interaction
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  await page.goto(`${baseUrl}/assistant`, { waitUntil: "networkidle" });
  await page.waitForSelector("#chat-message-input", { timeout: 10000 });

  const textarea = page.locator("#chat-message-input");
  await textarea.focus();

  // Test typing line 1
  await textarea.type("How to apply for Sandhya Suraksha pension?");

  // Test Shift+Enter for new line
  await page.keyboard.down("Shift");
  await page.keyboard.press("Enter");
  await page.keyboard.up("Shift");

  // Test typing line 2
  await textarea.type("My Aadhaar is 5489 1234 5678 and OTP is 492011, can I verify independently?");

  // Verify text contains newline
  const val = await textarea.inputValue();
  console.log(`Textarea content has newline: ${val.includes("\n")}`);
  if (!val.includes("\n")) {
    throw new Error("Shift+Enter did not insert a newline in textarea!");
  }

  // Press Enter (without Shift) to send
  await page.keyboard.press("Enter");

  // Wait for response bubble to appear
  await page.waitForSelector("text=[Demo agent (no API key)]", { timeout: 10000 });
  console.log("✓ Response received with honest [Demo agent (no API key)] notice");

  // Verify status badge
  const badgeText = await page.locator("text=Demo agent (no API key)").first().innerText();
  console.log(`✓ Status badge displayed: "${badgeText}"`);

  // Take desktop screenshot
  const deskPath = path.join(screenshotDir, "assistant-real-desktop-1920x1080.png");
  await page.screenshot({ path: deskPath, fullPage: true });
  console.log(`✓ Saved ${deskPath} (${fs.statSync(deskPath).size} bytes)`);

  await context.close();

  // Test 2: Mobile viewport screenshot
  const mobContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
  });
  const mobPage = await mobContext.newPage();
  await mobPage.goto(`${baseUrl}/assistant`, { waitUntil: "networkidle" });
  await mobPage.waitForSelector("#chat-message-input", { timeout: 10000 });

  const mobPath = path.join(screenshotDir, "assistant-real-mobile-390x844.png");
  await mobPage.screenshot({ path: mobPath, fullPage: true });
  console.log(`✓ Saved ${mobPath} (${fs.statSync(mobPath).size} bytes)`);

  await mobContext.close();
  await browser.close();
  server.close();
  console.log("All assistant keyboard tests and screenshots complete!");
}

run().catch((err) => {
  console.error("Keyboard test error:", err);
  process.exit(1);
});
