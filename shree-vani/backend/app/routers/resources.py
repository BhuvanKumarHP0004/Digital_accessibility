"""
Local Resource Websites Audit and Remediation Router.
Exposes endpoints to:
- List all available local website resources.
- Run local axe-core audits with Matplotlib visual violation plotting.
- Fetch original sanitized HTML preview vs WCAG 2.2 AA Remediated Solution HTML preview.
"""

from fastapi import APIRouter, HTTPException
from fastapi.responses import HTMLResponse
from typing import List, Dict, Any
from ..services.local_resources_service import (
    LOCAL_SITES,
    audit_local_site,
    get_local_site_html,
    remediate_html_for_wcag,
    prepare_problem_preview_html,
    prepare_solution_preview_html,
)
from ..schemas.schemas import AuditResponse, ViolationItem
from ..services.scoring import SCORING_VERSION
from ..services.database import save_audit_result

router = APIRouter(prefix="/resources", tags=["local-resources"])

# Cache for local audit results to ensure instant responses after initial scan
_local_audits_cache: Dict[str, Any] = {}


@router.get("/sites", response_model=List[Dict[str, Any]])
def list_local_sites():
    """List all available local website resource packages."""
    items = []
    for key, cfg in LOCAL_SITES.items():
        items.append({
            "key": key,
            "id": cfg["id"],
            "name": cfg["name"],
            "url": cfg["url"],
            "sector": cfg["sector"],
            "source": "local_resource",
        })
    return items


@router.get("/audit/{site_key}", response_model=AuditResponse)
async def get_or_run_local_audit(site_key: str):
    """Audit a local website resource, generate matplotlib violation overlay map, and return results."""
    if site_key not in LOCAL_SITES:
        raise HTTPException(status_code=404, detail=f"Local site '{site_key}' not found.")

    if site_key in _local_audits_cache:
        cached = _local_audits_cache[site_key]
        return cached

    try:
        res = await audit_local_site(site_key)
        violations_items: List[ViolationItem] = []
        for v in res["violations"]:
            violations_items.append(
                ViolationItem(
                    id=v["id"],
                    audit_id=f"audit-{site_key}",
                    rule_id=v["rule_id"],
                    impact=v["impact"],
                    wcag_criterion=v["wcag_criterion"],
                    description=v["description"],
                    help_url=v.get("help_url", ""),
                    selector=v["selector"],
                    html_target=v["html_target"],
                    recommended_fix=v["recommended_fix"],
                    remediation_status=v["remediation_status"],
                )
            )

        audit_dict = {
            "id": f"audit-{site_key}",
            "url": res["url"],
            "final_url": res["url"],
            "page_title": res["portal_name"],
            "timestamp": "2026-11-27T09:30:00+05:30",
            "status": "completed",
            "scoring_version": SCORING_VERSION,
            "score": res["score"],
            "status_label": res["status_label"],
            "tag": "LOCAL_RESOURCE",
            "critical_count": res["critical_count"],
            "serious_count": res["serious_count"],
            "moderate_count": res["moderate_count"],
            "minor_count": res["minor_count"],
            "total_violations": res["total_violations"],
            "passes_count": res.get("passes_count", 15),
            "sanitized_html": res["raw_html"],
            "screenshot": res["screenshot"],
            "error_message": None,
        }

        # Save to DB so it can be navigated to in Remediation workspace
        save_audit_result(audit_dict, [v.model_dump() for v in violations_items])

        resp = AuditResponse(**audit_dict, violations=violations_items)
        _local_audits_cache[site_key] = resp
        return resp
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to audit local site '{site_key}': {str(e)}")


@router.get("/preview/{site_key}/problem", response_class=HTMLResponse)
def get_problem_preview(site_key: str):
    """Renders the original local website HTML with its exact original CSS and assets."""
    if site_key not in LOCAL_SITES:
        raise HTTPException(status_code=404, detail="Site not found.")
    try:
        html = prepare_problem_preview_html(site_key)
        return HTMLResponse(content=html)
    except Exception as e:
        raise HTTPException(status_code=404, detail=f"Failed to load problem preview: {str(e)}")


@router.get("/preview/{site_key}/solution", response_class=HTMLResponse)
async def get_solution_preview(site_key: str):
    """Renders the remediated version from the resolved copy with all original CSS and WCAG AA fixes."""
    cfg = LOCAL_SITES.get(site_key)
    if not cfg:
        raise HTTPException(status_code=404, detail="Site not found.")

    violations = []
    if site_key in _local_audits_cache:
        violations = [v.model_dump() for v in _local_audits_cache[site_key].violations]
    else:
        try:
            res = await audit_local_site(site_key)
            violations = res["violations"]
        except Exception:
            pass

    try:
        remediated = prepare_solution_preview_html(site_key, violations)
        return HTMLResponse(content=remediated)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate solution preview: {str(e)}")
