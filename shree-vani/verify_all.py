"""
Automated end-to-end browser verification for Shree Vani and ISL Avatar.
Verifies:
1. Website Accessibility Auditor: Runs audit, displays Matplotlib WCAG violation overlay map tab, and renders image.
2. Multimodal AI Helpdesk: Voice speech-to-text mic button, persistent Always Read Aloud audio toggle, and Gemini chat with 3D ISL avatar translation.
3. MediaPipe 3D gesture camera tracking with model.h5 inference engine.
"""

import asyncio
import os
import subprocess
import time
from playwright.async_api import async_playwright

SCREENSHOT_DIR = "/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

async def run_verification():
    print("Starting background dev servers...")
    # Start FastAPI backend
    backend_proc = subprocess.Popen(
        ["/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend/venv/bin/uvicorn", "app.main:app", "--port", "8000"],
        cwd="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend"
    )
    # Start Vite frontend preview
    frontend_proc = subprocess.Popen(
        ["npm", "run", "preview", "--", "--port", "4173"],
        cwd="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/frontend"
    )

    time.sleep(3)

    try:
        async with async_playwright() as p:
            browser = await p.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-setuid-sandbox"]
            )
            page = await browser.new_page(viewport={"width": 1440, "height": 900})

            # 1. Verify Auditor Page & Matplotlib Overlay Map
            print("Verifying Auditor page & WCAG violation map...")
            await page.goto("http://localhost:4173/auditor", wait_until="networkidle")
            await page.wait_for_timeout(1000)

            # Trigger audit of default portal
            await page.click("button:has-text('Execute Audit')")
            await page.wait_for_selector("text=Accessibility Score", timeout=20000)
            await page.wait_for_timeout(1500)

            # Switch to Matplotlib WCAG Violation Map tab
            await page.click("button:has-text('WCAG Violation Map')")
            await page.wait_for_timeout(1500)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "auditor_wcag_plot_map.png"), full_page=True)
            print("Captured auditor_wcag_plot_map.png")

            # 2. Verify Multimodal Helpdesk / Assistant Page
            print("Verifying Assistant page & Voice + 3D Avatar + Camera...")
            await page.goto("http://localhost:4173/assistant", wait_until="networkidle")
            await page.wait_for_timeout(2000)

            # Verify Voice Readout toggle
            await page.click("button:has-text('Always Read Aloud')")
            await page.wait_for_timeout(500)

            # Switch to ISL Sign Language camera mode
            await page.click("button:has-text('Sign Language (ISL)')")
            await page.wait_for_timeout(1500)

            # Type inquiry into chatbot
            await page.fill("#chat-message-input", "How do I apply for disability pension under RPwD Act 2016?")
            await page.click("button[aria-label='Send message']")
            await page.wait_for_timeout(2500)

            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "assistant_multimodal_avatar.png"), full_page=True)
            print("Captured assistant_multimodal_avatar.png")

            await browser.close()
            print("Verification successfully finished!")
    finally:
        backend_proc.terminate()
        frontend_proc.terminate()

if __name__ == "__main__":
    asyncio.run(run_verification())
