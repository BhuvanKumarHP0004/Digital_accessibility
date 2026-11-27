import asyncio
import os
import subprocess
import time
from playwright.async_api import async_playwright

async def run():
    os.makedirs("/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main/screenshots", exist_ok=True)

    # Launch server on port 8008
    print("Starting FastAPI app on http://localhost:8008...")
    server = subprocess.Popen(
        ["/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend/venv/bin/uvicorn", "app:app", "--host", "127.0.0.1", "--port", "8008"],
        cwd="/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main",
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE
    )
    time.sleep(2)

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=[
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--use-gl=swiftshader",
                ]
            )
            context = await browser.new_context(viewport={"width": 1920, "height": 1080})
            page = await context.new_page()

            page.on("console", lambda msg: print(f"[Browser Console] {msg.type}: {msg.text}"))

            print("Navigating to http://localhost:8008...")
            await page.goto("http://localhost:8008", wait_until="networkidle")
            await asyncio.sleep(2.0)

            # 1. Capture initial page with 3D Avatar
            await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main/screenshots/isl_app_initial_1920x1080.png")
            print("Captured initial full application screenshot")

            # 2. Type text in live streaming interpreter and click Sign
            live_input = page.locator("#avatar-live-input")
            await live_input.fill("HELLO WORLD")
            sign_btn = page.locator("#avatar-live-sign-btn")
            await sign_btn.click()
            await asyncio.sleep(2.0)

            # 3. Capture active streaming sign in 3D avatar
            await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main/screenshots/isl_app_signing_stream_1920x1080.png")
            print("Captured live streaming signing screenshot")

            # 4. Capture at laptop viewport (1366x768)
            await page.set_viewport_size({"width": 1366, "height": 768})
            await asyncio.sleep(1.0)
            await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main/screenshots/isl_app_laptop_1366x768.png")
            print("Captured laptop viewport screenshot")

            # 5. Capture at mobile viewport (390x844)
            await page.set_viewport_size({"width": 390, "height": 844})
            await asyncio.sleep(1.0)
            await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/ISL_Project-main/screenshots/isl_app_mobile_390x844.png")
            print("Captured mobile viewport screenshot")

            await browser.close()
            print("Browser test completed successfully.")
    finally:
        server.terminate()
        server.wait()
        print("Server stopped.")

if __name__ == "__main__":
    asyncio.run(run())
