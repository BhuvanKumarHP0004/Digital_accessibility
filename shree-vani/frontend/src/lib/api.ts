/**
 * Digital Accessibility and Evaluation of Public Websites API Client
 */

const API_BASE = (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE) || "http://localhost:8000/api";

export interface ScoreBreakdown {
  critical_count: number;
  serious_count: number;
  moderate_count: number;
  minor_count: number;
  critical_deduction: number;
  serious_deduction: number;
  moderate_deduction: number;
  minor_deduction: number;
  total_deduction: number;
  raw_score: number;
  formula: string;
}

export interface Portal {
  id: string;
  name: string;
  display_name?: string;
  url: string;
  sector: string;
  tag: string;
  description: string;
  score: number;
  status: string;
  critical_violations: number;
  serious_violations: number;
  moderate_violations: number;
  minor_violations: number;
  last_audited: string;
  audit_id?: string;
  score_breakdown?: ScoreBreakdown;
}

export interface FieldObservation {
  id: string;
  location_name: string;
  address: string;
  gps_latitude: number;
  gps_longitude: number;
  visit_date: string;
  visit_time: string;
  observation: string;
  evaluation_focus: string[];
  institution_privacy_note: string;
}

export interface LegalReference {
  title: string;
  authority: string;
  mandate: string;
}

export interface Persona {
  name: string;
  age: number;
  disability: string;
  location: string;
  native_language: string;
  civic_goal: string;
  primary_barrier: string;
}

export interface HealthInfo {
  status: string;
  backend_version: string;
  scoring_version: string;
  database_initialized: boolean;
  mode: string;
  playwright_ready: boolean;
  ollama_connected: boolean;
  timestamp: string;
}

export interface AuditData {
  id: string;
  url: string;
  final_url: string;
  page_title?: string;
  timestamp: string;
  status: string;
  scoring_version: string;
  score: number;
  status_label: string;
  tag: string;
  critical_count: number;
  serious_count: number;
  moderate_count: number;
  minor_count: number;
  total_violations: number;
  passes_count?: number;
  sanitized_html?: string;
  screenshot?: string;
  violations: Array<{
    id: string;
    audit_id: string;
    rule_id: string;
    impact: string;
    wcag_criterion: string;
    description: string;
    help_url?: string;
    selector: string;
    html_target: string;
    recommended_fix: string;
    remediation_status: string;
  }>;
}

export interface AssistantResponse {
  response_text: string;
  detected_intent: string;
  suggested_actions: string[];
  privacy_badge: string;
  model_status: string;
  redacted_input: string;
  regional_audio_available: boolean;
}

export const api = {
  async getHealth(): Promise<HealthInfo> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error("Backend offline");
    return res.json();
  },

  async getPortals(): Promise<{ summary: any; portals: Portal[] }> {
    const res = await fetch(`${API_BASE}/portals`);
    if (!res.ok) throw new Error("Failed to load portals");
    return res.json();
  },

  async getObservations(): Promise<{
    survey_date: string;
    district: string;
    academic_affiliation: string;
    tag: string;
    observations: FieldObservation[];
    legal_references: LegalReference[];
    illustrative_personas: Persona[];
  }> {
    const res = await fetch(`${API_BASE}/observations`);
    if (!res.ok) throw new Error("Failed to load observations");
    return res.json();
  },

  async runAudit(url: string): Promise<AuditData> {
    const res = await fetch(`${API_BASE}/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Scan request failed" }));
      throw new Error(err.detail || "Scan failed");
    }
    return res.json();
  },

  async getAudit(id: string): Promise<AuditData> {
    const res = await fetch(`${API_BASE}/audit/${id}`);
    if (!res.ok) throw new Error("Audit record not found");
    return res.json();
  },

  async sendAssistantMessage(message: string, inputChannel: string = "text", language: string = "en"): Promise<AssistantResponse> {
    const res = await fetch(`${API_BASE}/assistant/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        input_channel: inputChannel,
        language,
      }),
    });
    if (!res.ok) throw new Error("Assistant request failed");
    return res.json();
  },

  async getReport(id: string, format: "json" | "csv" = "json"): Promise<any> {
    const res = await fetch(`${API_BASE}/reports/${id}?format=${format}`);
    if (!res.ok) throw new Error("Report not found");
    return format === "csv" ? res.text() : res.json();
  },

  async getRemediations(auditId: string): Promise<RemediationListResponse> {
    const res = await fetch(`${API_BASE}/remediate/${auditId}`);
    if (!res.ok) throw new Error("Failed to load remediations");
    return res.json();
  },
};

/* ---------- Remediation types ---------- */

export interface RemediationItem {
  id: string;
  audit_id: string;
  violation_id: string;
  original_html: string;
  proposed_html: string;
  explanation: string;
  is_verified: boolean;
  verification_status: string;
}

export interface RemediationListResponse {
  audit_id: string;
  portal_name: string;
  url: string;
  total_violations: number;
  score: number;
  status_label: string;
  tag: string;
  remediations: RemediationItem[];
}
