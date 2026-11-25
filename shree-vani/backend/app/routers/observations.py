"""Hassan field survey observations router."""
from fastapi import APIRouter
from typing import Dict, Any
import json
from pathlib import Path
from ..services.database import get_all_observations

router = APIRouter(prefix="/observations", tags=["observations"])
SEED_FILE = Path(__file__).resolve().parent.parent.parent / "data" / "demo_seed.json"

@router.get("", response_model=Dict[str, Any])
def list_observations():
    obs = get_all_observations()
    legal_refs = []
    personas = []
    if SEED_FILE.exists():
        with open(SEED_FILE, "r", encoding="utf-8") as f:
            data = json.load(f)
            legal_refs = data.get("legal_references", [])
            personas = data.get("illustrative_personas", [])

    return {
        "survey_date": "18 November 2026",
        "district": "Hassan, Karnataka",
        "academic_affiliation": "Navkis College of Engineering / VTU",
        "tag": "FIELD_OBSERVATION",
        "observations": obs,
        "legal_references": legal_refs,
        "illustrative_personas": personas
    }
