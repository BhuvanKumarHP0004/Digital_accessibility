import asyncio
import os
from playwright.async_api import async_playwright

async def run():
    os.makedirs("/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots", exist_ok=True)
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

        # Listen to console logs
        page.on("console", lambda msg: print(f"[Browser Console] {msg.type}: {msg.text}"))

        # Navigate directly to /assistant route (BrowserRouter)
        print("Navigating to http://localhost:5173/assistant")
        await page.goto("http://localhost:5173/assistant", wait_until="networkidle")
        await asyncio.sleep(2)

        # 1. Capture initial assistant page with 3D avatar window
        await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots/avatar_initial_1920x1080.png")
        print("Captured initial avatar screenshot at 1920x1080")

        # 2. Open ISL Sources & References modal
        sources_btn = page.locator("button:has-text('ISL Sources')")
        if await sources_btn.count() > 0:
            await sources_btn.click()
            await asyncio.sleep(1)
            await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots/avatar_sources_modal_1920x1080.png")
            print("Captured ISL sources modal screenshot")
            # Close modal
            close_btn = page.locator("button:has-text('Close Reference')")
            if await close_btn.count() > 0:
                await close_btn.click()
                await asyncio.sleep(0.5)

        # 3. Test sending a message to trigger chatbot response and ISL avatar animation
        print("Sending chat query: 'How does a blind citizen book a bus ticket on KSRTC?'")
        textarea = page.locator("textarea#chat-message-input")
        await textarea.wait_for(state="visible", timeout=10000)
        await textarea.fill("How does a blind citizen book a bus ticket on KSRTC?")
        send_btn = page.locator("button:has-text('Send')")
        await send_btn.click()
        await asyncio.sleep(3.0)

        # Screenshot after assistant responds and avatar signs response
        await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots/avatar_signing_response_1920x1080.png")
        print("Captured avatar signing chatbot response at 1920x1080")

        # 4. Capture at 1366x768 (laptop)
        await page.set_viewport_size({"width": 1366, "height": 768})
        await asyncio.sleep(1.0)
        await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots/avatar_laptop_1366x768.png")
        print("Captured laptop view at 1366x768")

        # 5. Capture at 390x844 (mobile)
        await page.set_viewport_size({"width": 390, "height": 844})
        await asyncio.sleep(1.0)
        await page.screenshot(path="/home/bhuvankumarhp/projects/Digital_accessibility/shree-vani/screenshots/avatar_mobile_390x844.png")
        print("Captured mobile view at 390x844")

        await browser.close()
        print("Verification script completed successfully.")

if __name__ == "__main__":
    asyncio.run(run())
