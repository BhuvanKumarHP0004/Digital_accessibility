"""Accessibility audit router."""
from fastapi import APIRouter, HTTPException
import uuid
from datetime import datetime
import ipaddress
import urllib.parse
from ..schemas.schemas import AuditRequest, AuditResponse, ViolationItem
from ..services.scoring import calculate_accessibility_score, SCORING_VERSION
from ..services.database import get_db_connection, get_audit_by_id

router = APIRouter(prefix="/audit", tags=["audit"])

def validate_public_url(url: str) -> str:
    """Validate URL format and prevent SSRF to private/internal IP ranges."""
    parsed = urllib.parse.urlparse(url.strip())
    if parsed.scheme not in ("http", "https"):
        raise HTTPException(status_code=400, detail="Invalid URL scheme. Only HTTP and HTTPS are permitted.")
    hostname = parsed.hostname
    if not hostname:
        raise HTTPException(status_code=400, detail="Invalid URL: Missing hostname.")
    
    # Block internal and loopback hostnames
    if hostname.lower() in ("localhost", "127.0.0.1", "::1", "0.0.0.0"):
        raise HTTPException(status_code=400, detail="Access to localhost and internal loopback addresses is prohibited.")
    
    try:
        ip = ipaddress.ip_address(hostname)
        if ip.is_private or ip.is_loopback or ip.is_reserved or ip.is_link_local:
            raise HTTPException(status_code=400, detail="Access to private or reserved IP ranges is prohibited.")
    except ValueError:
        # Hostname is a domain name, not a raw IP address
        pass

    return url.strip()

@router.post("", response_model=AuditResponse)
def create_audit(req: AuditRequest):
    validated_url = validate_public_url(req.url)
    audit_id = f"audit-{uuid.uuid4().hex[:8]}"
    now = datetime.now().isoformat()

    # Pre-seeded demo baseline violations for initial demonstration
    demo_violations = [
        ViolationItem(
            id=f"viol-{uuid.uuid4().hex[:6]}",
            audit_id=audit_id,
            rule_id="image-alt",
            impact="serious",
            wcag_criterion="WCAG 1.1.1 Non-text Content (Level A)",
            description="Images must have alternate text providing equivalent purpose for screen reader users.",
            help_url="https://dequeuniversity.com/rules/axe/4.10/image-alt",
            selector="header > div.brand-logo > img",
            html_target='<img src="/static/emblem.png" class="emblem">',
            recommended_fix='Add descriptive alt attribute: <img src="/static/emblem.png" class="emblem" alt="Government of Karnataka Official State Emblem">',
            remediation_status="proposed"
        ),
        ViolationItem(
            id=f"viol-{uuid.uuid4().hex[:6]}",
            audit_id=audit_id,
            rule_id="color-contrast",
            impact="moderate",
            wcag_criterion="WCAG 1.4.3 Contrast (Minimum) (Level AA)",
            description="Elements must meet minimum color contrast ratio threshold of 4.5:1 for normal text.",
            help_url="https://dequeuniversity.com/rules/axe/4.10/color-contrast",
            selector="nav.quick-links > a.btn-portal",
            html_target='<a class="btn-portal" style="color: #94a3b8; background-color: #f8fafc;">Apply Online</a>',
            recommended_fix='Update foreground color to meet 4.5:1 contrast: style="color: #1F5F4A; background-color: #F1E7D6;"',
            remediation_status="proposed"
        ),
        ViolationItem(
            id=f"viol-{uuid.uuid4().hex[:6]}",
            audit_id=audit_id,
            rule_id="button-name",
            impact="critical",
            wcag_criterion="WCAG 4.1.2 Name, Role, Value (Level A)",
            description="Buttons must have discernible text so screen readers can announce their function.",
            help_url="https://dequeuniversity.com/rules/axe/4.10/button-name",
            selector="form#searchForm > button.search-icon-btn",
            html_target='<button class="search-icon-btn"><i class="fa fa-search"></i></button>',
            recommended_fix='Add aria-label: <button class="search-icon-btn" aria-label="Search Portal Schemes"><i class="fa fa-search"></i></button>',
            remediation_status="proposed"
        ),
        ViolationItem(
            id=f"viol-{uuid.uuid4().hex[:6]}",
            audit_id=audit_id,
            rule_id="label",
            impact="serious",
            wcag_criterion="WCAG 1.3.1 Info and Relationships (Level A)",
            description="Form <input> elements must have an associated <label>.",
            help_url="https://dequeuniversity.com/rules/axe/4.10/label",
            selector="input#rationCardNo",
            html_target='<input type="text" id="rationCardNo" placeholder="Enter RC Number">',
            recommended_fix='Associate visible label: <label for="rationCardNo">Ration Card Number</label><input type="text" id="rationCardNo" placeholder="Enter RC Number">',
            remediation_status="proposed"
        )
    ]

    crit = sum(1 for v in demo_violations if v.impact == "critical")
    ser = sum(1 for v in demo_violations if v.impact == "serious")
    mod = sum(1 for v in demo_violations if v.impact == "moderate")
    min_cnt = sum(1 for v in demo_violations if v.impact == "minor")
    score, status_label = calculate_accessibility_score(crit, ser, mod, min_cnt)

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("""
    INSERT INTO audits (id, url, final_url, timestamp, status, scoring_version, score, status_label,
                        tag, critical_count, serious_count, moderate_count, minor_count, total_violations)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        audit_id, validated_url, validated_url, now, "completed", SCORING_VERSION, score, status_label,
        "DEMO_DATA", crit, ser, mod, min_cnt, len(demo_violations)
    ))

    for v in demo_violations:
        cur.execute("""
        INSERT INTO violations (id, audit_id, rule_id, impact, wcag_criterion, description, help_url,
                                selector, html_target, recommended_fix, remediation_status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            v.id, v.audit_id, v.rule_id, v.impact, v.wcag_criterion, v.description, v.help_url,
            v.selector, v.html_target, v.recommended_fix, v.remediation_status
        ))
    conn.commit()
    conn.close()

    return AuditResponse(
        id=audit_id,
        url=validated_url,
        final_url=validated_url,
        timestamp=now,
        status="completed",
        scoring_version=SCORING_VERSION,
        score=score,
        status_label=status_label,
        tag="DEMO_DATA",
        critical_count=crit,
        serious_count=ser,
        moderate_count=mod,
        minor_count=min_cnt,
        total_violations=len(demo_violations),
        violations=demo_violations
    )

@router.get("/{audit_id}", response_model=AuditResponse)
def get_audit(audit_id: str):
    data = get_audit_by_id(audit_id)
    if not data:
        raise HTTPException(status_code=404, detail="Audit not found")
    violations = [ViolationItem(**v) for v in data.get("violations", [])]
    return AuditResponse(**{**data, "violations": violations})
