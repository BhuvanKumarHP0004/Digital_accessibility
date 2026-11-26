"""Tests for F3.1: portal-specific remediation engine with honesty constraints.

Verifies:
1. Item 1: No invented text for image-alt, label, link-name.
   Uses placeholders and marks "Needs human review" unless element carries clear evidence.
2. Item 2: Color contrast calculation: before and after ratios computed accurately,
   before < 4.5:1, proposed color >= 4.5:1 (passes WCAG AA).
3. Item 3: Status lifecycle strictly enforced:
   "Proposed", "Applied in preview", "Re-scan passed", "Needs human review", "Manually verified".
   Manual verification requires explicit human confirmation.
4. Item 4: Re-scan endpoint deterministically recomputes before/after scores using score-v1
   and includes explicit demo portal snapshot notice.
5. Every portal gets unique remediations from its own violations.
"""

import pytest
from collections import defaultdict
from fastapi.testclient import TestClient
from app.main import app
from app.services.database import init_db, get_db_connection
from app.services.remediation_engine import (
    generate_proposed_remediation,
    calculate_contrast_ratio,
    relative_luminance,
    hex_to_rgb,
)
from app.services.scoring import calculate_accessibility_score

client = TestClient(app)


def test_no_invented_content_placeholders():
    """Item 1: image-alt without evidence must NOT invent 'Portal Logo'.

    Must use placeholder and require human review.
    """
    html_no_title = '<img src="/logo.png" class="banner-logo">'
    res = generate_proposed_remediation(html_no_title, "Add alt text", "image-alt")

    assert res["needs_human_input"] is True
    assert res["verification_status"] == "Needs human review"
    assert "alt=\"[describe this image]\"" in res["proposed_html"]
    assert "Portal Logo" not in res["proposed_html"]
    assert res["input_field_label"] == "Alternative text (alt)"


def test_suggestion_allowed_only_with_clear_evidence():
    """Item 1: Suggestion is only allowed when element carries clear evidence,

    and must be explicitly labelled 'Suggested from existing text'.
    """
    # Case with clear title attribute
    html_with_title = '<img src="/emblem.png" title="Karnataka State Emblem">'
    res = generate_proposed_remediation(html_with_title, "Add alt text", "image-alt")

    assert res["needs_human_input"] is True
    assert res["suggested_text"] == "Karnataka State Emblem"
    assert "Suggested from existing text" in res["suggestion_source"]
    assert "[Karnataka State Emblem]" in res["proposed_html"]

    # Form label with placeholder attribute
    html_input = '<input id="q" type="text" placeholder="Search schemes">'
    res_input = generate_proposed_remediation(html_input, "Add label", "label")
    assert res_input["suggested_text"] == "Search schemes"
    assert "Suggested from existing text" in res_input["suggestion_source"]


def test_contrast_ratio_calculation():
    """Item 2: Contrast ratios must be computed using WCAG relative luminance formula.

    Must show before (<4.5) and after (>=4.5) ratios.
    """
    # #999 on white: known failure (~2.8:1)
    ratio_999 = calculate_contrast_ratio("#999", "#FFFFFF")
    assert ratio_999 < 4.5
    assert 2.7 <= ratio_999 <= 3.0

    # #1a1a1a on white: known pass (>15:1)
    ratio_1a1a1a = calculate_contrast_ratio("#1a1a1a", "#FFFFFF")
    assert ratio_1a1a1a >= 4.5
    assert ratio_1a1a1a > 15.0

    # Test full remediation output
    html = '<a class="nav-link" style="color:#999">Services</a>'
    res = generate_proposed_remediation(html, "Fix contrast", "color-contrast")

    assert res["contrast_ratio_before"] is not None
    assert res["contrast_ratio_after"] is not None
    assert res["contrast_before"] < 4.5
    assert res["contrast_after"] >= 4.5
    assert res["contrast_passes_aa"] is True
    assert "color:#1a1a1a" in res["proposed_html"]


def test_verification_status_lifecycle():
    """Item 3: Status values must strictly follow the allowed set.

    Manual verification cannot be set without explicit confirmation.
    """
    res = client.get("/api/remediate/audit-portal-01")
    assert res.status_code == 200
    data = res.json()

    valid_statuses = {
        "Proposed",
        "Applied in preview",
        "Re-scan passed",
        "Needs human review",
        "Manually verified",
    }

    for rem in data["remediations"]:
        assert rem["verification_status"] in valid_statuses

    # Test PATCH to update with human input
    first_rem = data["remediations"][0]
    vid = first_rem["violation_id"]

    patch_res = client.patch(
        f"/api/remediate/audit-portal-01/{vid}",
        json={"user_input_text": "State Services Official Logo"},
    )
    assert patch_res.status_code == 200
    patched = patch_res.json()
    assert patched["verification_status"] == "Applied in preview"
    assert "State Services Official Logo" in patched["proposed_html"]

    # Test manual verification toggle
    verify_res = client.patch(
        f"/api/remediate/audit-portal-01/{vid}",
        json={"is_verified": True},
    )
    assert verify_res.status_code == 200
    assert verify_res.json()["verification_status"] == "Manually verified"
    assert verify_res.json()["is_verified"] is True

    # Test invalid status rejected
    bad_res = client.patch(
        f"/api/remediate/audit-portal-01/{vid}",
        json={"verification_status": "Fake Status"},
    )
    assert bad_res.status_code == 400


def test_rescan_deterministic_score_and_notice():
    """Item 4: Re-scan endpoint computes before/after score using score-v1 formula

    and includes explicit demo portal snapshot notice.
    """
    res_init = client.get("/api/remediate/audit-portal-01")
    assert res_init.status_code == 200
    init_data = res_init.json()
    all_vids = [r["violation_id"] for r in init_data["remediations"]]

    # Apply fixes for 5 violations
    fixed_vids = all_vids[:5]
    rescan_res = client.post(
        "/api/remediate/audit-portal-01/rescan",
        json={"applied_violation_ids": fixed_vids},
    )
    assert rescan_res.status_code == 200
    rescan_data = rescan_res.json()

    # Must state demo portal snapshot condition
    assert rescan_data["has_snapshot"] is False
    assert "No real DOM snapshot stored for demo portal" in rescan_data["snapshot_notice"]

    # Before and after scores must follow formula
    assert rescan_data["before_score"] == init_data["score"]
    assert rescan_data["after_score"] > rescan_data["before_score"]
    assert rescan_data["resolved_count"] == 5
    assert (
        rescan_data["resolved_count"] + rescan_data["remaining_count"]
        == rescan_data["before_violations_count"]
    )


def test_every_portal_has_remediations():
    """Each demo portal must have remediations equal to its violation count."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT id, audit_id FROM portals")
    portals = [dict(row) for row in cur.fetchall()]
    conn.close()

    for portal in portals:
        audit_id = portal["audit_id"]
        res = client.get(f"/api/remediate/{audit_id}")
        assert res.status_code == 200, f"Failed for {audit_id}"
        data = res.json()

        conn2 = get_db_connection()
        cur2 = conn2.cursor()
        cur2.execute(
            "SELECT COUNT(*) FROM violations WHERE audit_id = ?", (audit_id,)
        )
        violation_count = cur2.fetchone()[0]
        conn2.close()

        assert len(data["remediations"]) == violation_count


def test_no_identical_fixes_across_portals():
    """No two portals may share an identical proposed_html unless original

    html_target values are literally identical.
    """
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT audit_id FROM portals")
    audit_ids = [row[0] for row in cur.fetchall()]
    conn.close()

    all_remediations = []
    for audit_id in audit_ids:
        res = client.get(f"/api/remediate/{audit_id}")
        assert res.status_code == 200
        for r in res.json()["remediations"]:
            all_remediations.append((audit_id, r["original_html"], r["proposed_html"]))

    proposed_index = defaultdict(list)
    for audit_id, original, proposed in all_remediations:
        proposed_index[proposed].append((audit_id, original))

    for proposed, entries in proposed_index.items():
        if len(entries) <= 1:
            continue
        audit_ids_for_this = set(e[0] for e in entries)
        if len(audit_ids_for_this) <= 1:
            continue
        originals = set(e[1] for e in entries)
        assert len(originals) == 1
