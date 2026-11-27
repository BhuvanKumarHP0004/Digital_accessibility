import asyncio
import os
import re
import base64
from typing import Dict, Any, List, Optional
from bs4 import BeautifulSoup
from app.services.scoring import calculate_accessibility_score

def compute_violations_score(violations: List[Dict[str, Any]]) -> Dict[str, Any]:
    critical = sum(1 for v in violations if v.get("impact") == "critical")
    serious = sum(1 for v in violations if v.get("impact") == "serious")
    moderate = sum(1 for v in violations if v.get("impact") == "moderate")
    minor = sum(1 for v in violations if v.get("impact") == "minor")
    score, status = calculate_accessibility_score(critical, serious, moderate, minor)
    
    if score >= 90:
        grade = "A"
    elif score >= 75:
        grade = "B"
    elif score >= 60:
        grade = "C"
    elif score >= 40:
        grade = "D"
    else:
        grade = "F"
        
    return {
        "score": score,
        "grade": grade,
        "status": status,
        "critical": critical,
        "serious": serious,
        "moderate": moderate,
        "minor": minor
    }

AXE_CORE_PATH = os.path.join(os.path.dirname(__file__), "vendor", "axe.min.js")

def sanitize_html_snapshot(raw_html: str, base_url: str) -> str:
    """
    Sanitize HTML snapshot for safe rendering inside a sandboxed iframe:
    1. Removes all <script> tags and javascript inline handlers
    2. Strips unsafe embedded objects and trackers
    3. Rewrites relative URLs to absolute based on target origin
    """
    soup = BeautifulSoup(raw_html, "html.parser")

    # Remove all scripts
    for s in soup.find_all("script"):
        s.decompose()

    # Remove iframes and objects for security
    for bad in soup.find_all(["iframe", "object", "embed", "applet"]):
        bad.decompose()

    # Remove inline event attributes (onclick, onload, onerror, etc.)
    for tag in soup.find_all(True):
        attrs = dict(tag.attrs)
        for attr in attrs:
            if attr.lower().startswith("on"):
                del tag.attrs[attr]

    # Ensure base tag exists or insert one
    head = soup.find("head")
    if not head:
        head = soup.new_tag("head")
        if soup.body:
            soup.body.insert_before(head)
        else:
            soup.append(head)

    # Insert <base href="..."> so CSS, fonts, and images load correctly
    base_tag = soup.new_tag("base", href=base_url)
    head.insert(0, base_tag)

    # Inject visual accessibility inspection banner
    banner = soup.new_tag("div", style=(
        "background: #1F1914; color: #FAF7F2; padding: 10px 16px; font-family: sans-serif; "
        "font-size: 13px; font-weight: 500; display: flex; justify-content: space-between; "
        "align-items: center; border-bottom: 2px solid #C2542D; position: sticky; top: 0; z-index: 99999;"
    ))
    banner.string = f"Sanitized Accessibility Snapshot for: {base_url} (Scripts & Tracking Disabled)"
    if soup.body:
        soup.body.insert(0, banner)

    return str(soup)

async def scan_url_with_playwright(url: str, timeout_seconds: int = 25) -> Dict[str, Any]:
    """
    Asynchronously audit a webpage using Playwright Chromium and axe-core.
    Extracts rendered DOM, screenshots, and WCAG 2.1/2.2 AA violations.
    """
    from playwright.async_api import async_playwright, TimeoutError as PlaywrightTimeoutError

    if not os.path.exists(AXE_CORE_PATH):
        raise FileNotFoundError(f"axe.min.js vendor bundle not found at {AXE_CORE_PATH}")

    with open(AXE_CORE_PATH, "r", encoding="utf-8") as f:
        axe_script = f.read()

    async with async_playwright() as p:
        # Launch headless chromium
        browser = await p.chromium.launch(
            headless=True,
            args=[
                "--no-sandbox",
                "--disable-setuid-sandbox",
                "--disable-dev-shm-usage",
                "--disable-gpu"
            ]
        )
        context = await browser.new_context(
            viewport={"width": 1280, "height": 800},
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36"
        )
        page = await context.new_page()

        try:
            # Navigate to page with timeout
            await page.goto(url, wait_until="domcontentloaded", timeout=timeout_seconds * 1000)
            # Give short window for hydration
            await page.wait_for_timeout(1500)

            page_title = await page.title()
            rendered_html = await page.content()

            # Capture screenshot
            screenshot_bytes = await page.screenshot(type="jpeg", quality=60, full_page=False)
            screenshot_b64 = f"data:image/jpeg;base64,{base64.b64encode(screenshot_bytes).decode('utf-8')}"

            # Inject axe-core and run evaluation with exact client bounding box extraction
            await page.evaluate(axe_script)
            axe_results = await page.evaluate("""
                async () => {
                    const results = await axe.run(document, {
                        runOnly: {
                            type: 'tag',
                            values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']
                        }
                    });

                    for (const v of results.violations) {
                        for (const node of v.nodes) {
                            let target = node.target;
                            let sel = Array.isArray(target) ? target.join(' ') : String(target);
                            try {
                                const el = document.querySelector(sel);
                                if (el) {
                                    const rect = el.getBoundingClientRect();
                                    node.bbox = {
                                        x: Math.round(rect.left + window.scrollX),
                                        y: Math.round(rect.top + window.scrollY),
                                        width: Math.round(rect.width),
                                        height: Math.round(rect.height),
                                        visible: rect.width > 0 && rect.height > 0
                                    };
                                } else {
                                    node.bbox = null;
                                }
                            } catch (e) {
                                node.bbox = null;
                            }
                        }
                    }
                    return results;
                }
            """)

            # Sanitize snapshot
            sanitized_html = sanitize_html_snapshot(rendered_html, url)

            # Map raw axe violations
            raw_violations = axe_results.get("violations", [])
            mapped_violations = []

            for idx, v in enumerate(raw_violations):
                impact = v.get("impact", "minor").lower()
                mapped_violations.append({
                    "id": f"v-{idx+1}",
                    "rule_id": v.get("id"),
                    "impact": impact,
                    "description": v.get("description"),
                    "help": v.get("help"),
                    "help_url": v.get("helpUrl"),
                    "tags": v.get("tags", []),
                    "wcag_tags": [t for t in v.get("tags", []) if "wcag" in t.lower() or "section" in t.lower()],
                    "nodes": [
                        {
                            "html": node.get("html", ""),
                            "target": node.get("target", []),
                            "failure_summary": node.get("failureSummary", ""),
                            "bbox": node.get("bbox")
                        }
                        for node in v.get("nodes", [])[:5]  # cap to first 5 nodes
                    ]
                })

            score_data = compute_violations_score(mapped_violations)

            return {
                "success": True,
                "url": url,
                "page_title": page_title or url,
                "score": score_data["score"],
                "grade": score_data["grade"],
                "critical_count": score_data["critical"],
                "serious_count": score_data["serious"],
                "moderate_count": score_data["moderate"],
                "minor_count": score_data["minor"],
                "violations": mapped_violations,
                "sanitized_html": sanitized_html,
                "screenshot": screenshot_b64,
                "passes_count": len(axe_results.get("passes", [])),
                "inapplicable_count": len(axe_results.get("inapplicable", []))
            }

        except PlaywrightTimeoutError:
            return {
                "success": False,
                "url": url,
                "error": f"Timeout after {timeout_seconds}s waiting for {url}. The portal may be unreachable, blocking automated requests, or experiencing heavy latency.",
                "status": "timeout"
            }
        except Exception as e:
            return {
                "success": False,
                "url": url,
                "error": str(e),
                "status": "error"
            }
        finally:
            await context.close()
            await browser.close()
