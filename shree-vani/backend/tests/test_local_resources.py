"""Tests for Local Website Resources router and audit engine."""
import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_list_local_sites():
    res = client.get("/api/resources/sites")
    assert res.status_code == 200
    sites = res.json()
    assert len(sites) == 10
    keys = [s["key"] for s in sites]
    assert "karnatakaone" in keys
    assert "sevasindhu" in keys
    assert "ksrtc" in keys
    assert "landrecords" in keys
    assert "karnataka_gov" in keys
    assert "sakala" in keys
    assert "nadakacheri" in keys
    assert "ksp" in keys
    assert "pgportal" in keys
    assert "cescmysore" in keys

def test_local_site_problem_preview():
    res = client.get("/api/resources/preview/karnatakaone/problem")
    assert res.status_code == 200
    assert "html" in res.headers["content-type"].lower()
    assert len(res.text) > 1000
    # Must contain base href pointing to static mount and link to stylesheet
    assert "/resources/raw/" in res.text
    assert "bootstrap.min.css" in res.text

def test_local_site_solution_preview():
    res = client.get("/api/resources/preview/karnatakaone/solution")
    assert res.status_code == 200
    assert "html" in res.headers["content-type"].lower()
    assert len(res.text) > 1000
    # Should contain WCAG fixes and base href pointing to resolved copy
    assert "/resources/resolved/" in res.text
    assert "bootstrap.min.css" in res.text
    assert "skip-link" in res.text or "Skip to Main" in res.text or "wcag-remediated" in res.text

def test_static_files_serving():
    # Verify raw asset serving
    raw_res = client.get("/resources/raw/www.karnatakaone.gov.in/www.karnatakaone.gov.in/Content/bootstrap.min.css")
    assert raw_res.status_code == 200
    assert len(raw_res.text) > 100

    # Verify resolved asset serving
    res_res = client.get("/resources/resolved/karnatakaone/www.karnatakaone.gov.in/Content/bootstrap.min.css")
    assert res_res.status_code == 200
    assert len(res_res.text) > 100

def test_local_site_audit_endpoint():
    res = client.get("/api/resources/audit/karnatakaone")
    assert res.status_code == 200
    data = res.json()
    assert data["tag"] == "LOCAL_RESOURCE"
    assert data["score"] > 0
    assert data["total_violations"] > 0
    assert "screenshot" in data
    assert data["screenshot"].startswith("data:image/png;base64,")
