"""
WCAG Visual Violation Plotter Module.
Uses matplotlib to plot and annotate WCAG 2.1/2.2 AA violations directly onto
webpage screenshots with color-coded bounding boxes, severity badges, and WCAG criteria tags.
"""

import io
import base64
from typing import List, Dict, Any, Optional
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import matplotlib.patches as patches
from PIL import Image, ImageDraw, ImageFont
import numpy as np


# Palette for severity indicators meeting WCAG AA contrast
SEVERITY_COLORS = {
    "critical": {"border": "#DC2626", "bg": "#FEF2F2", "text": "#991B1B"},    # Red
    "serious":  {"border": "#EA580C", "bg": "#FFF7ED", "text": "#9A3412"},    # Orange
    "moderate": {"border": "#D97706", "bg": "#FFFBEB", "text": "#92400E"},    # Amber
    "minor":    {"border": "#2563EB", "bg": "#EFF6FF", "text": "#1E40AF"},    # Blue
}


def generate_annotated_wcag_map(
    screenshot_bytes_or_b64: Optional[str] = None,
    violations: Optional[List[Dict[str, Any]]] = None,
    page_title: str = "Audited Web Portal",
    url: str = ""
) -> str:
    """
    Renders an annotated accessibility map highlighting WCAG violation zones.
    Returns a data URI string (data:image/png;base64,...) ready for <img src="...">.
    """
    violations = violations or []

    # 1. Load screenshot image or create an illustrative synthetic portal layout
    if screenshot_bytes_or_b64:
        try:
            raw_b64 = screenshot_bytes_or_b64
            if "," in raw_b64:
                raw_b64 = raw_b64.split(",", 1)[1]
            img_data = base64.b64decode(raw_b64)
            pil_img = Image.open(io.BytesIO(img_data)).convert("RGB")
        except Exception:
            pil_img = _create_fallback_canvas(page_title, url)
    else:
        pil_img = _create_fallback_canvas(page_title, url)

    img_w, img_h = pil_img.size

    # 2. Setup matplotlib figure with high DPI
    dpi = 100
    fig_w = img_w / dpi
    fig_h = img_h / dpi
    fig, ax = plt.subplots(figsize=(fig_w, fig_h), dpi=dpi)

    ax.imshow(pil_img)
    ax.set_xlim(0, img_w)
    ax.set_ylim(img_h, 0)  # Origin at top-left matching web coordinates

    # 3. Draw bounding boxes and violation annotations
    # If nodes have bounding boxes, use them; otherwise, place staggered callouts
    for idx, v in enumerate(violations):
        impact = (v.get("impact") or "moderate").lower()
        color_info = SEVERITY_COLORS.get(impact, SEVERITY_COLORS["moderate"])
        rule_id = v.get("rule_id", "axe-rule")
        wcag_tag = v.get("wcag_criterion") or (v.get("wcag_tags", ["WCAG AA"])[0] if v.get("wcag_tags") else "WCAG 2.2 AA")
        selector = v.get("selector", "")

        # Determine bounding box position
        bbox = _resolve_element_bbox(idx, v, img_w, img_h)
        bx, by, bw, bh = bbox

        # Draw semi-transparent bounding highlight
        rect_fill = patches.Rectangle(
            (bx, by), bw, bh,
            linewidth=0,
            facecolor=color_info["border"],
            alpha=0.15
        )
        ax.add_patch(rect_fill)

        # Draw crisp bounding box stroke
        rect_stroke = patches.Rectangle(
            (bx, by), bw, bh,
            linewidth=2.5,
            edgecolor=color_info["border"],
            facecolor="none",
            linestyle="-"
        )
        ax.add_patch(rect_stroke)

        # Badge label text
        label_text = f"#{idx+1} [{impact.upper()}] {rule_id}\n{wcag_tag}"

        # Place label tag directly above or below the bounding box
        label_y = max(24, by - 10) if by > 40 else by + bh + 24
        label_x = min(bx, img_w - 280)

        ax.text(
            label_x,
            label_y,
            label_text,
            fontsize=9,
            fontweight="bold",
            color=color_info["text"],
            bbox=dict(
                boxstyle="round,pad=0.4,rounding_size=0.3",
                facecolor=color_info["bg"],
                edgecolor=color_info["border"],
                linewidth=1.5,
                alpha=0.95
            ),
            verticalalignment="center",
            horizontalalignment="left"
        )

    # 4. Add legend and title header at top
    header_text = f"WCAG 2.1/2.2 AA Violation Overlay Map | {len(violations)} Violations Identified"
    fig.text(
        0.02, 0.98,
        header_text,
        fontsize=11,
        fontweight="bold",
        color="#1F1914",
        backgroundcolor="#FAF7F2",
        verticalalignment="top"
    )

    ax.axis("off")
    plt.subplots_adjust(left=0, right=1, top=1, bottom=0)

    # 5. Export to PNG Base64
    buf = io.BytesIO()
    plt.savefig(buf, format="png", bbox_inches="tight", pad_inches=0.05, dpi=dpi)
    plt.close(fig)
    buf.seek(0)
    annotated_b64 = f"data:image/png;base64,{base64.b64encode(buf.read()).decode('utf-8')}"
    return annotated_b64


def _resolve_element_bbox(index: int, violation: Dict[str, Any], img_w: int, img_h: int):
    """
    Extract exact client coordinates and bounding dimensions from the DOM node.
    If the element is visible on the webpage, returns the exact (x, y, width, height).
    If the barrier is document/meta level (e.g., html[lang], meta[viewport]),
    places an organized notification banner at the top of the canvas.
    """
    nodes = violation.get("nodes", [])
    if nodes and isinstance(nodes[0], dict) and nodes[0].get("bbox"):
        b = nodes[0]["bbox"]
        if isinstance(b, dict):
            raw_w = b.get("width", 0)
            raw_h = b.get("height", 0)
            raw_x = b.get("x", 0)
            raw_y = b.get("y", 0)

            if raw_w > 0 and raw_h > 0 and raw_y < img_h:
                bx = max(0, min(int(raw_x), img_w - 30))
                by = max(0, min(int(raw_y), img_h - 20))
                bw = max(24, min(int(raw_w), img_w - bx))
                bh = max(18, min(int(raw_h), img_h - by))
                return (bx, by, bw, bh)

    # Document-level or meta barriers (e.g. html[lang], missing skip-link, viewport meta)
    # Neatly distribute along the top header zone with distinct tags
    banner_w = min(360, max(240, img_w // 3))
    banner_h = 44
    col = index % 3
    row = index // 3
    bx = 20 + col * (banner_w + 16)
    by = 50 + row * (banner_h + 16)

    # Clamp within canvas
    bx = min(bx, max(0, img_w - banner_w - 20))
    by = min(by, max(0, img_h - banner_h - 20))
    return (bx, by, banner_w, banner_h)


def _create_fallback_canvas(title: str, url: str) -> Image.Image:
    """Creates a clean synthetic webpage canvas for portals where headless browser is blocked."""
    w, h = 1200, 750
    img = Image.new("RGB", (w, h), color="#FAF7F2")
    draw = ImageDraw.Draw(img)

    # Browser header bar
    draw.rectangle([0, 0, w, 54], fill="#1F1914")
    draw.ellipse([20, 22, 30, 32], fill="#EF4444")
    draw.ellipse([36, 22, 46, 32], fill="#F59E0B")
    draw.ellipse([52, 22, 62, 32], fill="#10B981")

    # URL bar
    draw.rounded_rectangle([100, 12, w - 80, 42], radius=6, fill="#2A241F")
    draw.text((120, 20), f"🔒 {url or 'https://karnatakaone.gov.in'} — {title}", fill="#FAF7F2")

    # Portal layout wireframe
    draw.rectangle([50, 80, 180, 130], fill="#E5DFD5") # Logo placeholder
    draw.rectangle([220, 95, w - 80, 120], fill="#EAE5DC") # Nav placeholder

    # Hero Banner
    draw.rectangle([50, 150, w - 50, 310], fill="#DED6C7")
    draw.text((80, 210), f"PUBLIC CITIZEN SERVICES: {title.upper()}", fill="#1F1914")

    # Content cards
    for col in range(3):
        cx = 50 + col * 380
        draw.rounded_rectangle([cx, 340, cx + 350, 560], radius=8, fill="#FFFFFF", outline="#DED6C7", width=2)
        draw.rectangle([cx + 20, 360, cx + 200, 380], fill="#1F1914")
        draw.rectangle([cx + 20, 400, cx + 330, 415], fill="#EAE5DC")
        draw.rectangle([cx + 20, 425, cx + 290, 440], fill="#EAE5DC")
        draw.rounded_rectangle([cx + 20, 480, cx + 180, 520], radius=6, fill="#C2542D")

    # Footer
    draw.rectangle([0, 620, w, h], fill="#1F1914")
    draw.text((50, 660), "Official Government Portal | Digital Accessibility Compliance Center", fill="#FAF7F2")

    return img
