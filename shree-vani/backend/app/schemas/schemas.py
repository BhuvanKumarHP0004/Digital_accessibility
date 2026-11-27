"""Pydantic schemas for Digital Accessibility Evaluation System."""
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class ScoreBreakdown(BaseModel):
    critical_count: int
    serious_count: int
    moderate_count: int
    minor_count: int
    critical_deduction: int
    serious_deduction: int
    moderate_deduction: int
    minor_deduction: int
    total_deduction: int
    raw_score: int
    formula: str = "Score = max(0, round(100 - (Critical × 12 + Serious × 6 + Moderate × 3 + Minor × 1)))"

class PortalItem(BaseModel):
    id: str
    name: str
    display_name: Optional[str] = None
    url: str
    sector: str
    tag: str = "DEMO_DATA"
    description: str
    score: int
    status: str
    critical_violations: int
    serious_violations: int
    moderate_violations: int
    minor_violations: int
    last_audited: str
    audit_id: Optional[str] = None
    score_breakdown: Optional[ScoreBreakdown] = None

class FieldObservationItem(BaseModel):
    id: str
    location_name: str
    address: str
    gps_latitude: float
    gps_longitude: float
    visit_date: str
    visit_time: str
    observation: str
    evaluation_focus: List[str]
    institution_privacy_note: str

class LegalReference(BaseModel):
    title: str
    authority: str
    mandate: str

class PersonaItem(BaseModel):
    name: str
    age: int
    disability: str
    location: str
    native_language: str
    civic_goal: str
    primary_barrier: str

class AuditRequest(BaseModel):
    url: str
    scan_depth: Optional[int] = 1
    live_scan: Optional[bool] = True

class ViolationItem(BaseModel):
    id: str
    audit_id: str
    rule_id: str
    impact: str  # critical, serious, moderate, minor
    wcag_criterion: str
    description: str
    help_url: Optional[str] = None
    selector: str
    html_target: str
    recommended_fix: str
    remediation_status: str = "pending"  # pending, proposed, applied, verified

class AuditResponse(BaseModel):
    id: str
    url: str
    final_url: str
    page_title: Optional[str] = None
    timestamp: str
    status: str  # queued, scanning, completed, failed
    scoring_version: str = "score-v1"
    score: int
    status_label: str  # Compliant, Partially Accessible, Inaccessible
    tag: str = "LIVE_AUDIT"
    critical_count: int
    serious_count: int
    moderate_count: int
    minor_count: int
    total_violations: int
    passes_count: Optional[int] = 0
    violations: List[ViolationItem] = []
    sanitized_html: Optional[str] = None
    screenshot: Optional[str] = None
    error_message: Optional[str] = None

class RemediationRequest(BaseModel):
    audit_id: str
    violation_id: Optional[str] = None
    apply_all: bool = False

class RemediationResult(BaseModel):
    id: str
    audit_id: str
    violation_id: str
    original_html: str
    proposed_html: str
    explanation: str
    is_verified: bool = False
    verification_status: str = "Proposed"  # Proposed, Applied in preview, Re-scan passed, Needs human review, Manually verified
    needs_human_input: bool = False
    input_field_label: Optional[str] = None
    placeholder_value: Optional[str] = None
    suggested_text: Optional[str] = None
    suggestion_source: Optional[str] = None
    contrast_ratio_before: Optional[str] = None
    contrast_ratio_after: Optional[str] = None
    contrast_before: Optional[float] = None
    contrast_after: Optional[float] = None
    contrast_passes_aa: Optional[bool] = None


class RemediationListResponse(BaseModel):
    """All remediations for a single audit, with audit context."""
    audit_id: str
    portal_name: str = ""
    url: str = ""
    total_violations: int = 0
    score: int = 0
    status_label: str = ""
    tag: str = "DEMO_DATA"
    has_snapshot: bool = False
    snapshot_notice: str = ""
    remediations: List[RemediationResult] = []


class RescanRequest(BaseModel):
    applied_violation_ids: List[str] = []


class RescanResponse(BaseModel):
    audit_id: str
    has_snapshot: bool
    snapshot_notice: str
    before_score: int
    after_score: int
    before_status: str
    after_status: str
    before_critical: int
    after_critical: int
    before_serious: int
    after_serious: int
    before_moderate: int
    after_moderate: int
    before_minor: int
    after_minor: int
    before_violations_count: int
    after_violations_count: int
    resolved_count: int
    remaining_count: int
    formula: str = "Score = max(0, round(100 - (Critical × 12 + Serious × 6 + Moderate × 3 + Minor × 1)))"

class AssistantChatRequest(BaseModel):
    message: str
    input_channel: str = "text"  # text, voice, isl
    language: str = "en"
    session_id: Optional[str] = "default-session"

class ISLLandmarkRequest(BaseModel):
    landmarks: List[Dict[str, float]]
    timestamp: Optional[float] = None

class ISLLandmarkResponse(BaseModel):
    sign: str
    phrase: str
    confidence: float
    is_confident: bool
    engine: str

class AssistantChatResponse(BaseModel):
    response_text: str
    detected_intent: str
    suggested_actions: List[str] = []
    privacy_badge: str
    model_status: str
    redacted_input: str
    regional_audio_available: bool = False

class HealthResponse(BaseModel):
    status: str
    backend_version: str
    scoring_version: str
    database_initialized: bool
    mode: str  # DEMO_MODE or LIVE_MODE
    playwright_ready: bool
    ollama_connected: bool
    timestamp: str
