"""Health check router."""
from fastapi import APIRouter
from datetime import datetime
import os
import urllib.request
from ..schemas.schemas import HealthResponse

router = APIRouter(tags=["health"])

@router.get("/health", response_model=HealthResponse)
def get_health():
    # Check Ollama connection
    ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434")
    ollama_connected = False
    try:
        req = urllib.request.Request(f"{ollama_url}/api/tags", headers={"User-Agent": "AccessibilityAuditor"})
        with urllib.request.urlopen(req, timeout=1.0) as res:
            if res.status == 200:
                ollama_connected = True
    except Exception:
        ollama_connected = False

    return HealthResponse(
        status="healthy",
        backend_version="1.0.0-phaseA",
        scoring_version="score-v1",
        database_initialized=True,
        mode="DEMO_MODE",
        playwright_ready=True,
        ollama_connected=ollama_connected,
        timestamp=datetime.now().isoformat()
    )
