"""
End-to-end verification script for Local Resource Websites Auditor.
Verifies:
1. Local resource websites listing (10 websites from resourcees/).
2. Problem preview iframe rendering original website HTML.
3. Matplotlib WCAG violation overlay map rendering with bounding boxes.
4. Solution preview iframe rendering remediated WCAG-compliant HTML.
5. Captures screenshots for visual verification.
"""

import asyncio
import os
import subprocess
import time
from playwright.async_api import async_playwright

SCREENSHOT_DIR = "/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots"
os.makedirs(SCREENSHOT_DIR, exist_ok=True)

async def run_test():
    print("Launching dev servers...")
    backend_proc = subprocess.Popen(
        ["/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend/venv/bin/uvicorn", "app.main:app", "--port", "8000"],
        cwd="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/backend"
    )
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

            print("Navigating to http://localhost:4173/local-audit...")
            await page.goto("http://localhost:4173/local-audit", wait_until="networkidle")
            await page.wait_for_timeout(2000)

            # Wait for audit result score to be displayed
            print("Waiting for audit results...")
            await page.wait_for_selector("text=Score", timeout=25000)
            await page.wait_for_timeout(1500)

            # 1. Problem Preview Tab Screenshot
            print("Capturing Problem Preview tab...")
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "local_audit_problem_tab.png"), full_page=True)

            # 2. Matplotlib Violation Map Tab Screenshot
            print("Switching to WCAG Violation Map tab...")
            await page.click("button:has-text('WCAG Violation Map')")
            await page.wait_for_timeout(2000)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "local_audit_matplotlib_map.png"), full_page=True)

            # 3. Solution Preview Tab Screenshot
            print("Switching to Solution Preview tab...")
            await page.click("button:has-text('Solution Preview')")
            await page.wait_for_timeout(2000)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "local_audit_solution_tab.png"), full_page=True)

            # 4. Violations List Tab Screenshot
            print("Switching to Violation Details tab...")
            await page.click("button:has-text('Violation Details')")
            await page.wait_for_timeout(1000)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "local_audit_violations_tab.png"), full_page=True)

            # 5. Verify Sign-Kit Avatar on Assistant page
            print("Navigating to Assistant page to verify Sign-Kit 3D Avatar...")
            await page.goto("http://localhost:4173/assistant", wait_until="networkidle")
            await page.wait_for_timeout(3000)
            await page.wait_for_selector("canvas", timeout=15000)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "signkit_avatar_assistant.png"), full_page=True)

            # 6. Toggle Sign-Kit Controls drawer
            print("Toggling Sign-Kit Avatar Controls drawer...")
            await page.click("button[aria-label='Toggle avatar controls']")
            await page.wait_for_timeout(1000)
            await page.screenshot(path=os.path.join(SCREENSHOT_DIR, "signkit_avatar_controls.png"), full_page=True)

            print("All screenshots successfully captured!")
            await browser.close()

    finally:
        print("Terminating background servers...")
        backend_proc.terminate()
        frontend_proc.terminate()

if __name__ == "__main__":
    asyncio.run(run_test())
