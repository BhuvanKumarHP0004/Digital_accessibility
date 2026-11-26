"""Tests for F3: portal-specific remediation engine.

Verifies:
1. Every portal gets remediations generated from its own violations.
2. No two portals share identical proposed_html unless their html_target
   values are truly identical.
3. Remediation count matches violation count per portal.
4. GET /api/remediate/{audit_id} returns correct data.
"""
import pytest
from collections import defaultdict
from fastapi.testclient import TestClient
from app.main import app
from app.services.database import init_db, get_db_connection
from app.services.remediation_engine import generate_proposed_html

client = TestClient(app)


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

        # Count violations for this audit
        conn2 = get_db_connection()
        cur2 = conn2.cursor()
        cur2.execute(
            "SELECT COUNT(*) FROM violations WHERE audit_id = ?", (audit_id,)
        )
        violation_count = cur2.fetchone()[0]
        conn2.close()

        assert len(data["remediations"]) == violation_count, (
            f"{audit_id}: {len(data['remediations'])} remediations "
            f"!= {violation_count} violations"
        )


def test_no_identical_fixes_across_portals():
    """No two portals may share an identical proposed_html unless their
    original html_target values are literally the same string."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT audit_id FROM portals")
    audit_ids = [row[0] for row in cur.fetchall()]
    conn.close()

    # Collect all remediations grouped by portal
    all_remediations: list[tuple[str, str, str]] = []  # (audit_id, original, proposed)

    for audit_id in audit_ids:
        res = client.get(f"/api/remediate/{audit_id}")
        assert res.status_code == 200
        for r in res.json()["remediations"]:
            all_remediations.append(
                (audit_id, r["original_html"], r["proposed_html"])
            )

    # Check: for any pair of remediations from DIFFERENT audits,
    # if proposed_html is identical, original_html must also be identical
    proposed_index: dict[str, list[tuple[str, str]]] = defaultdict(list)
    for audit_id, original, proposed in all_remediations:
        proposed_index[proposed].append((audit_id, original))

    for proposed, entries in proposed_index.items():
        if len(entries) <= 1:
            continue
        # Multiple entries share this proposed_html
        audit_ids_for_this = set(e[0] for e in entries)
        if len(audit_ids_for_this) <= 1:
            continue  # Same portal, different violations can share fixes
        # Different portals share this fix — originals must be identical
        originals = set(e[1] for e in entries)
        assert len(originals) == 1, (
            f"Different portals share identical proposed fix but have different "
            f"original HTML:\n"
            f"Proposed: {proposed[:100]}...\n"
            f"Originals: {originals}"
        )


def test_proposed_html_differs_from_original():
    """Every proposed_html must differ from the original_html
    (the fix must actually change something)."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT audit_id FROM portals")
    audit_ids = [row[0] for row in cur.fetchall()]
    conn.close()

    for audit_id in audit_ids:
        res = client.get(f"/api/remediate/{audit_id}")
        assert res.status_code == 200
        for r in res.json()["remediations"]:
            assert r["proposed_html"] != r["original_html"], (
                f"Remediation {r['id']} has identical original and proposed HTML: "
                f"{r['original_html'][:80]}"
            )


def test_remediation_has_explanation():
    """Every remediation must have a non-empty explanation."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT audit_id FROM portals LIMIT 1")
    audit_id = cur.fetchone()[0]
    conn.close()

    res = client.get(f"/api/remediate/{audit_id}")
    assert res.status_code == 200
    for r in res.json()["remediations"]:
        assert r["explanation"], f"Empty explanation for {r['id']}"
        assert len(r["explanation"]) > 20, f"Explanation too short for {r['id']}"


def test_single_remediation_endpoint():
    """GET /api/remediate/{audit_id}/{violation_id} returns one record."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT audit_id FROM portals LIMIT 1")
    audit_id = cur.fetchone()[0]
    cur.execute(
        "SELECT id FROM violations WHERE audit_id = ? LIMIT 1", (audit_id,)
    )
    violation_id = cur.fetchone()[0]
    conn.close()

    res = client.get(f"/api/remediate/{audit_id}/{violation_id}")
    assert res.status_code == 200
    data = res.json()
    assert data["violation_id"] == violation_id
    assert data["audit_id"] == audit_id
    assert data["original_html"]
    assert data["proposed_html"]


def test_remediation_404_for_unknown_audit():
    """Unknown audit_id returns 404."""
    res = client.get("/api/remediate/nonexistent-audit-999")
    assert res.status_code == 404
