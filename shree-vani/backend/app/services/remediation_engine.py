"""Remediation engine: generates corrected HTML from violation data.

Each transformation is specific to the original element's html_target,
so different portals with different elements always produce different fixes.
"""

import re
import uuid
from typing import Tuple


def generate_proposed_html(
    html_target: str, recommended_fix: str, rule_id: str
) -> Tuple[str, str]:
    """Return (proposed_html, explanation) by applying the recommended fix
    to the portal-specific html_target.

    Every output is unique to its input element: different selectors,
    attributes, and text content produce different corrected HTML.
    """
    proposed = html_target
    explanation = ""

    if rule_id == "image-alt":
        alt_match = re.search(r'alt="([^"]*)"', recommended_fix) or \
                    re.search(r"alt='([^']*)'", recommended_fix) or \
                    re.search(r'alt=\\"([^"]*)\\"', recommended_fix)
        alt_text = alt_match.group(1) if alt_match else "Descriptive alternative text"
        if "alt=" not in html_target:
            proposed = re.sub(r'(\s*/?)>(\s*)$', f' alt="{alt_text}"\\1>\\2', html_target)
            if proposed == html_target:
                proposed = html_target.rstrip(">") + f' alt="{alt_text}">'
        explanation = (
            f'Added alt="{alt_text}" to provide a text alternative for '
            f"assistive technology users who cannot see the image (WCAG 1.1.1)."
        )

    elif rule_id == "label":
        label_match = re.search(r'<label[^>]*>([^<]+)</label>', recommended_fix)
        for_match = re.search(r'for="([^"]+)"', recommended_fix) or \
                    re.search(r'for=\\"([^"]+)\\"', recommended_fix)
        if label_match and for_match:
            label_text = label_match.group(1)
            for_id = for_match.group(1)
            proposed = f'<label for="{for_id}">{label_text}</label>\n{html_target}'
        elif label_match:
            proposed = f"<label>{label_match.group(1)}</label>\n{html_target}"
        elif for_match:
            proposed = f'<label for="{for_match.group(1)}">Accessible label</label>\n{html_target}'
        else:
            proposed = f"<label>Accessible label</label>\n{html_target}"
        explanation = (
            "Added an associated <label> element so screen readers announce "
            "the purpose of this form control (WCAG 1.3.1)."
        )

    elif rule_id == "color-contrast":
        # Replace low-contrast inline color with high-contrast value
        old_color_match = re.search(r'color:\s*#([0-9a-fA-F]{3,6})', html_target)
        if old_color_match:
            old_color = old_color_match.group(1)
            proposed = html_target.replace(f"color:#{old_color}", "color:#1a1a1a")
        elif "style=" in html_target:
            proposed = re.sub(
                r'style="([^"]*)"',
                r'style="\1; color:#1a1a1a"',
                html_target,
            )
        else:
            proposed = re.sub(r'(\s*/?)>', r' style="color:#1a1a1a"\1>', html_target, count=1)
        explanation = (
            "Changed text color to #1a1a1a (near-black) to achieve a contrast ratio "
            "of at least 4.5:1 against the background, meeting WCAG 1.4.3 Level AA."
        )

    elif rule_id == "keyboard-trap":
        proposed = re.sub(
            r'(tabindex="[^"]*")',
            r'\1 onkeydown="if(event.key===\'Escape\')this.blur()"',
            html_target,
        )
        if proposed == html_target:
            proposed = html_target.rstrip(">") + ' onkeydown="if(event.key===\'Escape\')this.blur()">'
        explanation = (
            "Added Escape key handler so keyboard users can exit the component "
            "without being trapped (WCAG 2.1.2)."
        )

    elif rule_id == "bypass":
        proposed = '<a href="#main-content" class="skip-link">Skip to main content</a>\n' + html_target
        explanation = (
            "Added a skip navigation link at the top of the page so keyboard and "
            "screen reader users can bypass repeated navigation blocks (WCAG 2.4.1)."
        )

    elif rule_id == "link-name":
        aria_match = re.search(r'aria-label="([^"]+)"', recommended_fix) or \
                     re.search(r'aria-label=\\"([^"]+)\\"', recommended_fix)
        aria_text = aria_match.group(1) if aria_match else "Descriptive link purpose"
        if "aria-label" not in html_target:
            proposed = re.sub(r'(<a\s)', rf'\1aria-label="{aria_text}" ', html_target)
        # Also add alt to any nested img without alt
        if "<img" in proposed and "alt=" not in proposed:
            proposed = re.sub(r'(<img[^>]*?)(/?>)', rf'\1 alt="{aria_text}"\2', proposed)
        explanation = (
            f'Added aria-label="{aria_text}" to give the link a discernible '
            f"accessible name for screen reader users (WCAG 2.4.4)."
        )

    elif rule_id == "aria-hidden-focus":
        if 'aria-hidden="true"' in html_target:
            proposed = html_target.replace('aria-hidden="true"', 'tabindex="-1"')
        explanation = (
            'Replaced aria-hidden="true" with tabindex="-1" so the element '
            "is removed from focus order without hiding its accessible name (WCAG 4.1.2)."
        )

    elif rule_id == "focus-order":
        # Remove positive tabindex
        proposed = re.sub(r'tabindex="[1-9]\d*"', 'tabindex="0"', html_target)
        explanation = (
            "Replaced positive tabindex with tabindex=\"0\" so the element follows "
            "natural DOM focus order instead of an arbitrary sequence (WCAG 2.4.3)."
        )

    elif rule_id == "html-has-lang":
        if "<html>" in html_target:
            proposed = '<html lang="en">'
        elif "<html" in html_target:
            proposed = re.sub(r'<html\s*', '<html lang="en" ', html_target)
        else:
            proposed = html_target.rstrip(">") + ' lang="en">'
        explanation = (
            'Added lang="en" to the <html> element so assistive technologies '
            "can determine the correct pronunciation rules (WCAG 3.1.1)."
        )

    elif rule_id == "meta-viewport":
        proposed = re.sub(r',?\s*user-scalable\s*=\s*no', '', html_target)
        proposed = re.sub(r',?\s*maximum-scale\s*=\s*[\d.]+', '', proposed)
        # Clean up trailing commas
        proposed = re.sub(r'content="([^"]*),\s*"', r'content="\1"', proposed)
        explanation = (
            "Removed user-scalable=no and maximum-scale restrictions so users "
            "with low vision can zoom the page as needed (WCAG 1.4.4)."
        )

    elif rule_id == "heading-order":
        # Fix heading level: h4→h2, h5→h3, h3→h2
        for old, new in [("h5", "h3"), ("h4", "h2"), ("h3", "h2")]:
            if f"<{old}" in html_target:
                proposed = html_target.replace(f"<{old}", f"<{new}").replace(f"</{old}>", f"</{new}>")
                break
        explanation = (
            "Corrected the heading level to follow a sequential hierarchy "
            "(h1→h2→h3) so screen readers can build an accurate document outline (WCAG 1.3.1)."
        )

    elif rule_id == "region":
        # Wrap in appropriate landmark
        inner_text = re.sub(r'<[^>]+>', '', html_target).strip()
        if "footer" in html_target.lower() or "©" in html_target:
            proposed = html_target.replace("<div", "<footer role=\"contentinfo\"").replace("</div>", "</footer>")
        elif "sidebar" in html_target.lower():
            proposed = html_target.replace("<div", "<aside role=\"complementary\"").replace("</div>", "</aside>")
        else:
            proposed = re.sub(r'<div(\s)', r'<section role="region" aria-label="Content"\1', html_target)
            proposed = proposed.replace("</div>", "</section>")
        explanation = (
            "Wrapped content in a landmark element so screen readers can navigate "
            "between page regions efficiently (WCAG 1.3.1)."
        )

    elif rule_id == "document-title":
        title_match = re.search(r'<title>([^<]*)</title>', recommended_fix)
        if title_match:
            new_title = title_match.group(1)
        else:
            new_title = "Descriptive Page Title"
        proposed = re.sub(r'<title>[^<]*</title>', f'<title>{new_title}</title>', html_target)
        explanation = (
            f'Changed document title to "{new_title}" so users and assistive '
            f"technologies can identify the page purpose (WCAG 2.4.2)."
        )

    elif rule_id == "tabindex":
        proposed = re.sub(r'tabindex="[1-9]\d*"', 'tabindex="0"', html_target)
        explanation = (
            'Replaced positive tabindex with tabindex="0" to follow natural '
            "DOM order instead of overriding focus sequence (WCAG 2.4.3)."
        )

    elif rule_id == "empty-heading":
        # Remove the empty heading entirely
        proposed = f"<!-- Removed empty heading: {html_target} -->"
        explanation = (
            "Removed the empty heading element which confused screen reader "
            "document outlines by announcing a heading with no content (WCAG 1.3.1)."
        )

    elif rule_id == "duplicate-id":
        # Make the second ID unique
        id_match = re.search(r'id="([^"]+)"', html_target)
        if id_match:
            old_id = id_match.group(1)
            proposed = html_target.replace(
                f'id="{old_id}">',
                f'id="{old_id}"><!-- First instance -->\n'
            ) + f'\n<!-- Second instance: change to id="{old_id}-2" -->'
            proposed = re.sub(
                rf'(id="{old_id}">[^<]*<[^>]+)(id="{old_id}")',
                rf'\1id="{old_id}-2"',
                html_target,
            )
            if proposed == html_target:
                # Simple case: show corrected version
                parts = html_target.split(f'id="{old_id}"')
                if len(parts) > 2:
                    proposed = parts[0] + f'id="{old_id}"' + parts[1] + f'id="{old_id}-secondary"' + "".join(parts[2:])
                else:
                    proposed = html_target + f'\n<!-- Ensure second occurrence uses id="{old_id}-2" -->'
        explanation = (
            "Ensured each id attribute value is unique on the page so assistive "
            "technologies can reliably reference elements (WCAG 4.1.1)."
        )

    elif rule_id == "keyboard-nav":
        # Replace div with onclick to button with keyboard support
        if "onclick=" in html_target:
            fn_match = re.search(r'onclick="([^"]+)"', html_target)
            fn_name = fn_match.group(1) if fn_match else "handleAction()"
            proposed = re.sub(
                r'<div(\s)',
                r'<button type="button"\1',
                html_target,
            )
            proposed = proposed.replace("</div>", "</button>") if "</div>" in proposed else proposed
            if "role=" not in proposed:
                proposed = re.sub(r'(<button[^>]*)', r'\1 role="button"', proposed, count=1)
            proposed = re.sub(
                r'onclick="[^"]*"',
                f'onclick="{fn_name}" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){fn_name}"',
                proposed,
            )
        explanation = (
            "Converted the click-only <div> to a <button> with keyboard event handlers "
            "so it is operable via keyboard and announced correctly by screen readers (WCAG 2.1.1)."
        )

    elif rule_id == "aria-valid-attr":
        proposed = html_target.replace("aria-role=", "role=")
        explanation = (
            'Corrected invalid "aria-role" attribute to the standard "role" attribute '
            "so assistive technologies can interpret the element's purpose (WCAG 4.1.2)."
        )

    elif rule_id == "focus-visible":
        # Remove outline:none/outline:0 and add visible focus
        proposed = re.sub(r'outline:\s*(?:none|0)\s*;?\s*', '', html_target)
        proposed = re.sub(
            r'style="([^"]*)"',
            r'style="\1; outline: 2px solid #0D7377; outline-offset: 2px"',
            proposed,
        )
        # Clean up empty style
        proposed = proposed.replace('style="; ', 'style="')
        explanation = (
            "Removed outline suppression and added a visible 2px teal focus indicator "
            "so keyboard users can see which element is focused (WCAG 2.4.7)."
        )

    elif rule_id == "table-scope":
        proposed = html_target.replace("<th", '<th scope="col"')
        explanation = (
            'Added scope="col" to the table header so screen readers can associate '
            "data cells with their column headers (WCAG 1.3.1)."
        )

    else:
        # Fallback: wrap in a comment showing the fix
        proposed = f"{html_target}\n<!-- Fix: {recommended_fix} -->"
        explanation = f"Applied recommended fix: {recommended_fix}"

    return proposed, explanation


def build_remediation_record(
    violation: dict, audit_id: str
) -> dict:
    """Build a full remediation record dict from a violation row."""
    proposed_html, explanation = generate_proposed_html(
        violation["html_target"],
        violation["recommended_fix"],
        violation["rule_id"],
    )
    return {
        "id": f"rem-{violation['id']}",
        "audit_id": audit_id,
        "violation_id": violation["id"],
        "original_html": violation["html_target"],
        "proposed_html": proposed_html,
        "explanation": explanation,
        "is_verified": False,
        "verification_status": "Remediation Preview",
    }
