"""Remediation engine router.

Provides:
  GET  /remediate/{audit_id}            → all remediations for an audit
  GET  /remediate/{audit_id}/{violation_id} → single remediation
  POST /remediate                       → (legacy) single remediation request
"""
from fastapi import APIRouter, HTTPException
from typing import List
from ..schemas.schemas import (
    RemediationRequest,
    RemediationResult,
    RemediationListResponse,
)
from ..services.database import get_db_connection, get_audit_by_id
from ..services.remediation_engine import build_remediation_record

router = APIRouter(prefix="/remediate", tags=["remediate"])


def _get_or_create_remediations(audit_id: str) -> List[dict]:
    """Fetch cached remediations from DB, or generate and cache them."""
    conn = get_db_connection()
    cur = conn.cursor()

    # Check cache
    cur.execute(
        "SELECT * FROM remediations WHERE audit_id = ? ORDER BY rowid", (audit_id,)
    )
    cached = [dict(row) for row in cur.fetchall()]
    if cached:
        conn.close()
        return cached

    # Generate from violations
    cur.execute(
        "SELECT * FROM violations WHERE audit_id = ? ORDER BY rowid", (audit_id,)
    )
    violations = [dict(row) for row in cur.fetchall()]

    if not violations:
        conn.close()
        return []

    remediations = []
    for v in violations:
        rec = build_remediation_record(v, audit_id)
        remediations.append(rec)
        cur.execute(
            """INSERT OR REPLACE INTO remediations
               (id, audit_id, violation_id, original_html, proposed_html,
                explanation, is_verified, verification_status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                rec["id"],
                rec["audit_id"],
                rec["violation_id"],
                rec["original_html"],
                rec["proposed_html"],
                rec["explanation"],
                0,
                rec["verification_status"],
            ),
        )

    conn.commit()
    conn.close()
    return remediations


@router.get("/{audit_id}", response_model=RemediationListResponse)
def get_audit_remediations(audit_id: str):
    """Return all remediations for an audit, generated from its violations."""
    audit = get_audit_by_id(audit_id)
    if not audit:
        raise HTTPException(status_code=404, detail=f"Audit {audit_id} not found")

    remediations = _get_or_create_remediations(audit_id)

    return RemediationListResponse(
        audit_id=audit_id,
        portal_name=audit.get("page_title", ""),
        url=audit.get("url", ""),
        total_violations=audit.get("total_violations", len(remediations)),
        score=audit.get("score", 0),
        status_label=audit.get("status_label", ""),
        tag=audit.get("tag", "DEMO_DATA"),
        remediations=[RemediationResult(**r) for r in remediations],
    )


@router.get("/{audit_id}/{violation_id}", response_model=RemediationResult)
def get_single_remediation(audit_id: str, violation_id: str):
    """Return a single remediation for one violation."""
    remediations = _get_or_create_remediations(audit_id)
    for r in remediations:
        if r["violation_id"] == violation_id:
            return RemediationResult(**r)
    raise HTTPException(
        status_code=404,
        detail=f"No remediation found for violation {violation_id}",
    )


@router.post("", response_model=RemediationResult)
def generate_remediation(req: RemediationRequest):
    """Legacy POST endpoint: generate or fetch a single remediation."""
    remediations = _get_or_create_remediations(req.audit_id)

    if req.violation_id:
        for r in remediations:
            if r["violation_id"] == req.violation_id:
                return RemediationResult(**r)

    if remediations:
        return RemediationResult(**remediations[0])

    raise HTTPException(status_code=404, detail="No violations found for this audit")
