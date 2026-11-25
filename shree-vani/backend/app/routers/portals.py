"""Portals and Scorecard router."""
from fastapi import APIRouter
from typing import List, Dict, Any
from ..services.database import get_all_portals
from ..schemas.schemas import PortalItem

router = APIRouter(prefix="/portals", tags=["portals"])

@router.get("", response_model=Dict[str, Any])
def list_portals():
    portals = get_all_portals()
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
