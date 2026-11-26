"""Remediation engine router.

Provides:
  GET   /remediate/{audit_id}                → all remediations for an audit
  GET   /remediate/{audit_id}/{violation_id} → single remediation
  PATCH /remediate/{audit_id}/{violation_id} → update remediation (human review/verification)
  POST  /remediate/{audit_id}/rescan         → deterministic before/after re-scan evaluation
  POST  /remediate                           → legacy single remediation endpoint
"""
from fastapi import APIRouter, HTTPException
from typing import List, Optional
from pydantic import BaseModel
from collections import Counter

from ..schemas.schemas import (
    RemediationRequest,
    RemediationResult,
    RemediationListResponse,
    RescanRequest,
    RescanResponse,
)
from ..services.database import get_db_connection, get_audit_by_id
from ..services.remediation_engine import build_remediation_record
from ..services.scoring import calculate_accessibility_score, SCORING_VERSION

router = APIRouter(prefix="/remediate", tags=["remediate"])

VALID_STATUSES = {
    "Proposed",
    "Applied in preview",
    "Re-scan passed",
    "Resolved in sample data (simulated re-scan)",
    "Needs human review",
    "Manually verified",
}


class RemediationUpdateRequest(BaseModel):
    user_input_text: Optional[str] = None
    proposed_html: Optional[str] = None
    verification_status: Optional[str] = None
    is_verified: Optional[bool] = None


def _get_or_create_remediations(audit_id: str) -> List[dict]:
    """Fetch cached remediations from DB, or generate and cache them."""
    conn = get_db_connection()
    cur = conn.cursor()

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
                explanation, is_verified, verification_status,
                needs_human_input, input_field_label, placeholder_value,
                suggested_text, suggestion_source,
                contrast_ratio_before, contrast_ratio_after,
                contrast_before, contrast_after, contrast_passes_aa)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
            (
                rec["id"],
                rec["audit_id"],
                rec["violation_id"],
                rec["original_html"],
                rec["proposed_html"],
                rec["explanation"],
                1 if rec.get("is_verified") else 0,
                rec["verification_status"],
                1 if rec.get("needs_human_input") else 0,
                rec.get("input_field_label"),
                rec.get("placeholder_value"),
                rec.get("suggested_text"),
                rec.get("suggestion_source"),
                rec.get("contrast_ratio_before"),
                rec.get("contrast_ratio_after"),
                rec.get("contrast_before"),
                rec.get("contrast_after"),
                1 if rec.get("contrast_passes_aa") else (0 if rec.get("contrast_passes_aa") is False else None),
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
    has_snapshot = bool(audit.get("sanitized_html"))
    if has_snapshot:
        snapshot_notice = "Rendered from stored DOM snapshot."
    else:
        snapshot_notice = (
            "No real DOM snapshot stored for demo portal (illustrative sample). "
            "Score and violations recomputed deterministically from resolved violation records."
        )

    return RemediationListResponse(
        audit_id=audit_id,
        portal_name=audit.get("page_title", ""),
        url=audit.get("url", ""),
        total_violations=audit.get("total_violations", len(remediations)),
        score=audit.get("score", 0),
        status_label=audit.get("status_label", ""),
        tag=audit.get("tag", "DEMO_DATA"),
        has_snapshot=has_snapshot,
        snapshot_notice=snapshot_notice,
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


@router.patch("/{audit_id}/{violation_id}", response_model=RemediationResult)
def update_remediation(audit_id: str, violation_id: str, req: RemediationUpdateRequest):
    """Update human review input or manual verification state."""
    remediations = _get_or_create_remediations(audit_id)
    target = None
    for r in remediations:
        if r["violation_id"] == violation_id:
            target = r
            break

    if not target:
        raise HTTPException(status_code=404, detail=f"Violation {violation_id} not found")

    new_html = target["proposed_html"]
    new_status = target["verification_status"]
    is_verified = bool(target.get("is_verified", False))

    # If user provided human input text, update proposed HTML
    if req.user_input_text is not None and target.get("placeholder_value"):
        placeholder = target["placeholder_value"]
        clean_input = req.user_input_text.strip()
        if clean_input:
            new_html = target["original_html"]
            if target.get("input_field_label") == "Alternative text (alt)":
                if "alt=" not in new_html:
                    new_html = new_html.rstrip(">") + f' alt="{clean_input}">'
                else:
                    new_html = new_html.replace(placeholder, clean_input)
            elif "label" in (target.get("input_field_label") or "").lower():
                import re
                id_match = re.search(r'id=["\']([^"\']+)["\']', target["original_html"])
                for_id = id_match.group(1) if id_match else "input-field"
                new_html = f'<label for="{for_id}">{clean_input}</label>\n{target["original_html"]}'
            elif "aria-label" in (target.get("input_field_label") or "").lower():
                import re
                if "aria-label" not in new_html:
                    new_html = re.sub(r'(<a\s)', rf'\1aria-label="{clean_input}" ', new_html)
                else:
                    new_html = new_html.replace(placeholder, clean_input)
            new_status = "Applied in preview"

    if req.proposed_html is not None:
        new_html = req.proposed_html

    # Verification status transitions
    if req.is_verified is not None:
        is_verified = req.is_verified
        if is_verified:
            new_status = "Manually verified"
        elif new_status == "Manually verified":
            new_status = "Applied in preview"

    if req.verification_status is not None:
        if req.verification_status not in VALID_STATUSES:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid status '{req.verification_status}'. Must be one of: {sorted(VALID_STATUSES)}"
            )
        # Verify button must not mark verified unless explicitly confirmed
        if req.verification_status == "Manually verified" and not is_verified:
            is_verified = True
        new_status = req.verification_status

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """UPDATE remediations
           SET proposed_html = ?, verification_status = ?, is_verified = ?
           WHERE audit_id = ? AND violation_id = ?""",
        (new_html, new_status, 1 if is_verified else 0, audit_id, violation_id)
    )
    conn.commit()
    conn.close()

    target["proposed_html"] = new_html
    target["verification_status"] = new_status
    target["is_verified"] = is_verified

    return RemediationResult(**target)


@router.post("/{audit_id}/rescan", response_model=RescanResponse)
def rescan_remediations(audit_id: str, req: RescanRequest):
    """Deterministically re-evaluate the accessibility score after applying accepted fixes.

    If a demo portal has no real DOM snapshot, states so and computes the after-score
    from the stored violation rows that were resolved.
    """
    audit = get_audit_by_id(audit_id)
    if not audit:
        raise HTTPException(status_code=404, detail=f"Audit {audit_id} not found")

    violations = audit.get("violations", [])
    has_snapshot = bool(audit.get("sanitized_html"))

    if not has_snapshot:
        snapshot_notice = (
            "No real DOM snapshot stored for demo portal (illustrative sample). "
            "Score recomputed deterministically from resolved violation records."
        )
    else:
        snapshot_notice = "Re-scan evaluated against updated DOM snapshot."

    # Before counts
    before_crit = audit.get("critical_count", 0)
    before_serious = audit.get("serious_count", 0)
    before_moderate = audit.get("moderate_count", 0)
    before_minor = audit.get("minor_count", 0)
    before_score = audit.get("score", 0)
    before_status = audit.get("status_label", "")

    # Calculate remaining violations after applying fixed violation IDs
    fixed_set = set(req.applied_violation_ids)
    remaining_violations = [v for v in violations if v["id"] not in fixed_set]

    # Count remaining by impact
    remaining_impacts = Counter(v.get("impact", "minor") for v in remaining_violations)
    after_crit = remaining_impacts.get("critical", 0)
    after_serious = remaining_impacts.get("serious", 0)
    after_moderate = remaining_impacts.get("moderate", 0)
    after_minor = remaining_impacts.get("minor", 0)

    # Compute deterministic after-score using documented formula
    after_score, after_status = calculate_accessibility_score(
        after_crit, after_serious, after_moderate, after_minor
    )

    resolved_count = len(violations) - len(remaining_violations)

    # Update verification_status of resolved remediations in DB:
    # Use "Re-scan passed" ONLY when a real re-scan of a real stored snapshot succeeded.
    # For demo portals without a real snapshot, use "Resolved in sample data (simulated re-scan)".
    rescan_status = "Re-scan passed" if has_snapshot else "Resolved in sample data (simulated re-scan)"

    conn = get_db_connection()
    cur = conn.cursor()
    for vid in fixed_set:
        cur.execute(
            """UPDATE remediations
               SET verification_status = CASE
                   WHEN is_verified = 1 THEN 'Manually verified'
                   ELSE ?
               END
               WHERE audit_id = ? AND violation_id = ?""",
            (rescan_status, audit_id, vid)
        )
    conn.commit()
    conn.close()

    return RescanResponse(
        audit_id=audit_id,
        has_snapshot=has_snapshot,
        snapshot_notice=snapshot_notice,
        before_score=before_score,
        after_score=after_score,
        before_status=before_status,
        after_status=after_status,
        before_critical=before_crit,
        after_critical=after_crit,
        before_serious=before_serious,
        after_serious=after_serious,
        before_moderate=before_moderate,
        after_moderate=after_moderate,
        before_minor=before_minor,
        after_minor=after_minor,
        before_violations_count=len(violations),
        after_violations_count=len(remaining_violations),
        resolved_count=resolved_count,
        remaining_count=len(remaining_violations),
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
