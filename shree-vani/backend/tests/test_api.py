"""API tests for Shree Vani backend routes."""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_endpoint():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    assert data["scoring_version"] == "score-v1"
    assert data["mode"] == "DEMO_MODE"

def test_portals_endpoint():
    res = client.get("/api/portals")
    assert res.status_code == 200
    data = res.json()
    assert "summary" in data
    assert "portals" in data
    assert data["summary"]["total_portals"] == 10
    # Every portal must carry DEMO_DATA tag
    for portal in data["portals"]:
        assert portal["tag"] == "DEMO_DATA"

def test_observations_endpoint():
    res = client.get("/api/observations")
    assert res.status_code == 200
    data = res.json()
    assert len(data["observations"]) == 4
    assert data["tag"] == "FIELD_OBSERVATION"
    assert "legal_references" in data
    assert "illustrative_personas" in data

def test_audit_url_validation_and_scoring():
    # Disallow internal loopback / SSRF
    bad_res = client.post("/api/audit", json={"url": "http://127.0.0.1:8000"})
    assert bad_res.status_code == 400

    bad_scheme = client.post("/api/audit", json={"url": "ftp://example.com"})
    assert bad_scheme.status_code == 400

    # Valid public URL
    res = client.post("/api/audit", json={"url": "https://karnatakaone.gov.in"})
    assert res.status_code == 200
    audit = res.json()
    assert audit["score"] > 0
    assert audit["scoring_version"] == "score-v1"
    assert len(audit["violations"]) > 0

def test_assistant_chat_pii_masking():
    res = client.post("/api/assistant/chat", json={
        "message": "My Aadhaar is 5566 7788 9900 and OTP is 123456, help me check pension.",
        "input_channel": "text"
    })
    assert res.status_code == 200
    data = res.json()
    assert "[REDACTED_AADHAAR]" in data["redacted_input"]
    assert "[REDACTED_OTP]" in data["redacted_input"]
    assert "5566" not in data["redacted_input"]
    assert "123456" not in data["redacted_input"]

def test_reports_csv_and_json():
    # JSON report
    res_json = client.get("/api/reports/portal-01?format=json")
    assert res_json.status_code == 200
    # CSV report
    res_csv = client.get("/api/reports/portal-01?format=csv")
    assert res_csv.status_code == 200
    assert "SHREE VANI ACCESSIBILITY AUDIT REPORT" in res_csv.text
