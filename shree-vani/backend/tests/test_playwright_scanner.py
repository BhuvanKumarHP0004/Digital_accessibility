"""Tests for Playwright scanner and DOM sanitization."""
import pytest
from app.services.playwright_scanner import sanitize_html_snapshot, compute_violations_score

def test_sanitize_html_snapshot():
    raw_html = """
    <!DOCTYPE html>
    <html>
    <head><title>Test Page</title><script>badCode();</script></head>
    <body>
        <h1 onclick="steal()">Accessible Title</h1>
        <iframe src="https://tracker.com"></iframe>
        <a href="/service">Link</a>
    </body>
    </html>
    """
    clean_html = sanitize_html_snapshot(raw_html, "https://karnataka.gov.in")
    assert "<script" not in clean_html
    assert "badCode" not in clean_html
    assert "onclick" not in clean_html
    assert "<iframe" not in clean_html
    assert "base href=\"https://karnataka.gov.in\"" in clean_html
    assert "Sanitized Accessibility Snapshot" in clean_html

def test_compute_violations_score():
    violations = [
        {"impact": "critical"},
        {"impact": "serious"},
        {"impact": "moderate"},
        {"impact": "minor"}
    ]
    # 100 - (12 + 6 + 3 + 1) = 78 (Grade B)
    score_res = compute_violations_score(violations)
    assert score_res["score"] == 78
    assert score_res["grade"] == "B"
    assert score_res["status"] == "Partially Accessible"
    assert score_res["critical"] == 1
    assert score_res["serious"] == 1
    assert score_res["moderate"] == 1
    assert score_res["minor"] == 1
