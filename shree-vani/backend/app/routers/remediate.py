"""Remediation engine router."""
from fastapi import APIRouter, HTTPException
import uuid
from ..schemas.schemas import RemediationRequest, RemediationResult
from ..services.database import get_db_connection

router = APIRouter(prefix="/remediate", tags=["remediate"])

@router.post("", response_model=RemediationResult)
def generate_remediation(req: RemediationRequest):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM violations WHERE audit_id = ? LIMIT 1", (req.audit_id,))
    v_row = cur.fetchone()
    conn.close()

    if not v_row:
        # Fallback sample remediation preview
        return RemediationResult(
            id=f"rem-{uuid.uuid4().hex[:6]}",
            audit_id=req.audit_id,
            violation_id=req.violation_id or "viol-sample",
            original_html='<button class="search-btn"><i class="fa fa-search"></i></button>',
            proposed_html='<button class="search-btn" aria-label="Search Schemes and Services"><i class="fa fa-search" aria-hidden="true"></i></button>',
            explanation="Added accessible name using aria-label to convey purpose to assistive technology users without altering visual appearance.",
            is_verified=False,
            verification_status="Remediation Preview"
        )

    v = dict(v_row)
    rem_id = f"rem-{uuid.uuid4().hex[:6]}"
    return RemediationResult(
        id=rem_id,
        audit_id=req.audit_id,
        violation_id=v["id"],
        original_html=v["html_target"],
        proposed_html=v["recommended_fix"],
        explanation=f"Remediated {v['rule_id']} by applying WCAG AA semantic enhancement to ensure accessible name and screen-reader compatibility.",
        is_verified=False,
        verification_status="Remediation Preview"
    )
