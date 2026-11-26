"""Portals and Scorecard router."""
from fastapi import APIRouter
from typing import List, Dict, Any
from ..services.database import get_all_portals
from ..schemas.schemas import PortalItem

router = APIRouter(prefix="/portals", tags=["portals"])


def _add_score_breakdown(portal: Dict[str, Any]) -> Dict[str, Any]:
    """Attach a computed score breakdown to a portal dict."""
    c = portal.get("critical_violations", 0)
    s = portal.get("serious_violations", 0)
    m = portal.get("moderate_violations", 0)
    n = portal.get("minor_violations", 0)

    c_ded = c * 12
    s_ded = s * 6
    m_ded = m * 3
    n_ded = n * 1
    total_ded = c_ded + s_ded + m_ded + n_ded

    portal["score_breakdown"] = {
        "critical_count": c,
        "serious_count": s,
        "moderate_count": m,
        "minor_count": n,
        "critical_deduction": c_ded,
        "serious_deduction": s_ded,
        "moderate_deduction": m_ded,
        "minor_deduction": n_ded,
        "total_deduction": total_ded,
        "raw_score": max(0, 100 - total_ded),
        "formula": "Score = max(0, round(100 - (Critical × 12 + Serious × 6 + Moderate × 3 + Minor × 1)))",
    }
    return portal


@router.get("", response_model=Dict[str, Any])
def list_portals():
    portals = get_all_portals()
    portals = [_add_score_breakdown(p) for p in portals]

    total_portals = len(portals)
    avg_score = round(sum(p["score"] for p in portals) / total_portals, 1) if total_portals > 0 else 0
    total_critical = sum(p["critical_violations"] for p in portals)
    total_serious = sum(p["serious_violations"] for p in portals)
    total_moderate = sum(p["moderate_violations"] for p in portals)
    total_minor = sum(p["minor_violations"] for p in portals)
    total_violations = total_critical + total_serious + total_moderate + total_minor

    return {
        "summary": {
            "total_portals": total_portals,
            "average_score": avg_score,
            "total_violations": total_violations,
            "total_critical": total_critical,
            "total_serious": total_serious,
            "total_moderate": total_moderate,
            "total_minor": total_minor,
            "scoring_version": "score-v1",
            "tag": "DEMO_DATA"
        },
        "portals": portals
    }
