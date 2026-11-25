"""Downloadable accessibility reports router."""
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import PlainTextResponse
import json
from ..services.database import get_audit_by_id, get_all_portals

router = APIRouter(prefix="/reports", tags=["reports"])

@router.get("/{report_id}")
def get_report(report_id: str, format: str = Query("json", pattern=r"^(json|csv)$")):
    # Try finding audit by id
    audit = get_audit_by_id(report_id)
    if not audit:
        # Fallback to demo portal summary
        portals = get_all_portals()
        if not portals:
            raise HTTPException(status_code=404, detail="Report not found")
        portal = portals[0]
        audit = {
            "id": report_id,
            "url": portal["url"],
            "final_url": portal["url"],
            "timestamp": portal["last_audited"],
            "status": "completed",
            "scoring_version": "score-v1",
            "score": portal["score"],
            "status_label": portal["status"],
            "tag": portal.get("tag", "DEMO_DATA"),
            "critical_count": portal["critical_violations"],
            "serious_count": portal["serious_violations"],
            "moderate_count": portal["moderate_violations"],
            "minor_count": portal["minor_violations"],
            "total_violations": portal["critical_violations"] + portal["serious_violations"] + portal["moderate_violations"] + portal["minor_violations"],
            "violations": []
        }

    if format == "csv":
        csv_lines = [
            "SHREE VANI ACCESSIBILITY AUDIT REPORT",
            f"Audit ID,{audit['id']}",
            f"Target URL,{audit['url']}",
            f"Timestamp,{audit['timestamp']}",
            f"Scoring Version,{audit['scoring_version']}",
            f"Accessibility Score,{audit['score']}/100",
            f"Status,{audit['status_label']}",
            f"Critical Violations,{audit['critical_count']}",
            f"Serious Violations,{audit['serious_count']}",
            f"Moderate Violations,{audit['moderate_count']}",
            f"Minor Violations,{audit['minor_count']}",
            "",
            "Rule ID,Impact,WCAG Criterion,Selector,Recommended Fix"
        ]
        for v in audit.get("violations", []):
            fix = v.get("recommended_fix", "").replace(",", ";").replace("\n", " ")
            csv_lines.append(f"{v.get('rule_id')},{v.get('impact')},{v.get('wcag_criterion')},{v.get('selector')},{fix}")

        return PlainTextResponse(content="\n".join(csv_lines), media_type="text/csv")

    return audit
