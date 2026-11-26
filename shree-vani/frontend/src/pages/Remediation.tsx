import React, { useState, useEffect, useRef } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Wrench,
  CheckCircle2,
  Code2,
  RefreshCw,
  ShieldCheck,
  AlertCircle,
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Sparkles,
  CheckSquare,
  Square,
  Eye,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { AudioCaptchaPlayer } from "../components/remediation/AudioCaptchaPlayer";
import { useAnnounce } from "../components/ui/LiveAnnouncer";
import {
  api,
  type RemediationItem,
  type RemediationListResponse,
  type RescanResponse,
} from "../lib/api";

/* ---------- Impact badge helper ---------- */
const impactVariant = (impact: string) =>
  impact === "critical"
    ? "critical"
    : impact === "serious"
    ? "serious"
    : impact === "moderate"
    ? "moderate"
    : "minor";

/* ---------- Status badge component ---------- */
const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  if (status === "Manually verified") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Manually verified
      </span>
    );
  }
  if (status === "Re-scan passed") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-peepal-100 text-peepal-800 border border-peepal-300">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        Re-scan passed
      </span>
    );
  }
  if (status === "Resolved in sample data (simulated re-scan)") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100/80 text-amber-900 border border-amber-300">
        <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
        Resolved in sample data (simulated re-scan)
      </span>
    );
  }
  if (status === "Applied in preview") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-300">
        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        Applied in preview
      </span>
    );
  }
  if (status === "Needs human review") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        Needs human review
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-stone-100 text-stone-700 border border-stone-300">
      Proposed
    </span>
  );
};

/* ---------- Single Remediation Card ---------- */
const RemediationCard: React.FC<{
  item: RemediationItem;
  violation: {
    rule_id: string;
    impact: string;
    wcag_criterion: string;
    description: string;
    selector: string;
  } | null;
  isHighlighted: boolean;
  onUpdate: (updated: RemediationItem) => void;
}> = ({ item, violation, isHighlighted, onUpdate }) => {
  const [expanded, setExpanded] = useState(true);
  const [inputText, setInputText] = useState("");
  const [saving, setSaving] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const { announce } = useAnnounce();

  useEffect(() => {
    if (isHighlighted && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      cardRef.current.focus();
    }
  }, [isHighlighted]);

  const impact = violation?.impact || "minor";
  const ruleId = violation?.rule_id || item.violation_id;
  const wcag = violation?.wcag_criterion || "";
  const description = violation?.description || "";
  const selector = violation?.selector || "";

  /* Handle human text input submission */
  const handleApplyInput = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    setSaving(true);
    try {
      const updated = await api.updateRemediation(item.audit_id, item.violation_id, {
        user_input_text: inputText.trim(),
        verification_status: "Applied in preview",
      });
      onUpdate(updated);
      announce(`Applied custom text for ${ruleId}. Status updated to Applied in preview.`);
    } catch (err) {
      console.error("Failed to update remediation:", err);
    } finally {
      setSaving(false);
    }
  };

  /* Handle manual verification checkbox toggle */
  const handleToggleVerified = async () => {
    const nextVerified = !item.is_verified;
    setSaving(true);
    try {
      const updated = await api.updateRemediation(item.audit_id, item.violation_id, {
        is_verified: nextVerified,
        verification_status: nextVerified ? "Manually verified" : "Applied in preview",
      });
      onUpdate(updated);
      announce(
        nextVerified
          ? `Marked ${ruleId} as manually verified by human auditor.`
          : `Removed manual verification from ${ruleId}.`
      );
    } catch (err) {
      console.error("Failed to update verification:", err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      className={`rounded-2xl border-2 transition-colors ${
        isHighlighted
          ? "border-saffron bg-saffron/5 ring-2 ring-saffron/30"
          : "border-borderfriendly bg-surface dark:bg-surface-dark"
      } shadow-warm overflow-hidden`}
    >
      {/* Header — always visible */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-warm-light/50 transition-colors cursor-pointer"
        aria-expanded={expanded}
        aria-label={`Remediation for rule ${ruleId}: ${description}`}
      >
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <Badge variant={impactVariant(impact) as any} label={impact.toUpperCase()} />
          <span className="font-bold text-base text-ink dark:text-ink-dark">
            {ruleId}
          </span>
          {wcag && (
            <span className="text-xs font-mono text-ink-muted">{wcag}</span>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={item.verification_status} />
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-ink-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-4 h-4 text-ink-muted" aria-hidden="true" />
          )}
        </div>
      </button>

      {/* Expandable body */}
      {expanded && (
        <div className="px-5 pb-5 space-y-4 border-t border-borderfriendly">
          {/* Description */}
          {description && (
            <p className="text-sm text-ink dark:text-ink-dark pt-3">
              {description}
            </p>
          )}

          {/* Selector */}
          {selector && (
            <div className="p-3 rounded-xl bg-warm-light border border-warm text-xs font-mono break-all">
              <strong className="font-sans block mb-1 text-ink-muted uppercase text-[11px]">
                Target Element Selector:
              </strong>
              <code>{selector}</code>
            </div>
          )}

          {/* Contrast calculation section (if color-contrast rule) */}
          {item.contrast_ratio_before && item.contrast_ratio_after && (
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-300 dark:bg-amber-950/20 dark:border-amber-700 space-y-2">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-amber-800 dark:text-amber-300" aria-hidden="true" />
                <strong className="text-sm font-bold text-ink dark:text-ink-dark">
                  Deterministic Color Contrast Measurement (WCAG 1.4.3 Level AA)
                </strong>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                <div className="p-3 rounded-lg bg-surface border border-warm space-y-1">
                  <span className="text-ink-muted uppercase font-bold block text-[11px]">
                    Original Contrast Ratio
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl font-bold text-terracotta">
                      {item.contrast_ratio_before}
                    </span>
                    <span className="text-terracotta font-semibold">(FAILS 4.5:1 minimum)</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-warm space-y-1">
                  <span className="text-ink-muted uppercase font-bold block text-[11px]">
                    Proposed Contrast Ratio
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-xl font-bold text-peepal-600 dark:text-peepal-300">
                      {item.contrast_ratio_after}
                    </span>
                    <span className="text-peepal-600 dark:text-peepal-300 font-semibold">
                      (PASSES WCAG AA &amp; AAA)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Human review input box (for image-alt, label, link-name) */}
          {item.needs_human_input && (
            <div className="p-4 rounded-xl bg-amber-50/50 border-2 border-amber-300 dark:bg-amber-950/20 dark:border-amber-700 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-ink dark:text-ink-dark flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-amber-700 dark:text-amber-400" aria-hidden="true" />
                    Human Review Required (No Invented Guessing)
                  </h4>
                  <p className="text-xs text-ink-muted dark:text-ink-light mt-0.5">
                    The correct wording cannot be known from the HTML alone. Enter the authentic text to apply this repair.
                  </p>
                </div>
                <Badge variant="serious" label="Needs human review" />
              </div>

              {/* Evidence suggestion chip */}
              {item.suggested_text && item.suggestion_source && (
                <div className="p-2.5 rounded-lg bg-surface border border-amber-200 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-ink">
                    <strong className="text-peepal-700 font-semibold">{item.suggestion_source}:</strong>{" "}
                    &quot;{item.suggested_text}&quot;
                  </span>
                  <button
                    type="button"
                    onClick={() => setInputText(item.suggested_text || "")}
                    className="text-xs font-bold text-peepal-700 hover:underline shrink-0 cursor-pointer"
                  >
                    Use this suggestion
                  </button>
                </div>
              )}

              <form onSubmit={handleApplyInput} className="flex flex-col sm:flex-row gap-2 items-end">
                <div className="flex-1 w-full">
                  <label
                    htmlFor={`input-${item.id}`}
                    className="block text-xs font-bold text-ink dark:text-ink-dark mb-1"
                  >
                    {item.input_field_label || "Enter required text"}:
                  </label>
                  <input
                    id={`input-${item.id}`}
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder={item.placeholder_value || "Enter text..."}
                    className="w-full px-3 py-2 rounded-lg border border-warm bg-surface text-ink text-xs focus:ring-2 focus:ring-peepal-500"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  size="sm"
                  disabled={saving || !inputText.trim()}
                  className="gap-1.5 whitespace-nowrap bg-peepal-700 text-white hover:bg-peepal-800"
                >
                  <Wrench className="w-4 h-4" aria-hidden="true" />
                  <span>Apply Text to Preview</span>
                </Button>
              </form>
            </div>
          )}

          {/* Side-by-side code comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Original */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Code2
                  className="w-4 h-4 text-terracotta"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-ink dark:text-ink-dark">
                  Original Inaccessible Element
                </span>
              </div>
              <div
                tabIndex={0}
                role="region"
                aria-label={`Original inaccessible code for ${ruleId}`}
                className="p-4 rounded-xl bg-ink text-canvas font-mono text-xs overflow-x-auto leading-relaxed border border-warm"
              >
                <pre className="whitespace-pre-wrap break-all">
                  {item.original_html}
                </pre>
              </div>
            </div>

            {/* Proposed */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Wrench
                  className="w-4 h-4 text-spruce"
                  aria-hidden="true"
                />
                <span className="text-sm font-bold text-ink dark:text-ink-dark">
                  Proposed Remediated Element
                </span>
              </div>
              <div
                tabIndex={0}
                role="region"
                aria-label={`Proposed remediated code for ${ruleId}`}
                className="p-4 rounded-xl bg-emerald-950 text-emerald-100 font-mono text-xs overflow-x-auto leading-relaxed border border-emerald-700"
              >
                <pre className="whitespace-pre-wrap break-all">
                  {item.proposed_html}
                </pre>
              </div>
            </div>
          </div>

          {/* Explanation */}
          <div className="p-3.5 rounded-xl bg-peepal-50 dark:bg-peepal-900/20 border border-peepal-200 dark:border-peepal-700 text-sm text-ink dark:text-ink-dark">
            <strong className="block font-bold mb-1">
              Remediation Rationale &amp; WCAG Impact:
            </strong>
            {item.explanation}
          </div>

          {/* Verification section: strictly human confirmation */}
          <div className="pt-2 border-t border-borderfriendly flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs font-semibold text-ink dark:text-ink-dark">
              <input
                type="checkbox"
                checked={item.is_verified}
                onChange={handleToggleVerified}
                disabled={saving}
                className="w-4 h-4 text-peepal-600 rounded focus:ring-peepal-500 cursor-pointer"
              />
              <span>
                Confirm manual human verification (only after a person inspects and accepts this fix)
              </span>
            </label>

            <span className="text-xs font-mono text-ink-muted">
              Current Status: <strong>{item.verification_status}</strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------- Main Remediation Page ---------- */
export const Remediation: React.FC = () => {
  const [searchParams] = useSearchParams();
  const auditId = searchParams.get("audit_id") || "";
  const highlightViolationId = searchParams.get("violation_id") || "";

  const [data, setData] = useState<RemediationListResponse | null>(null);
  const [auditViolations, setAuditViolations] = useState<
    Array<{
      id: string;
      rule_id: string;
      impact: string;
      wcag_criterion: string;
      description: string;
      selector: string;
    }>
  >([]);
  const [rescanResult, setRescanResult] = useState<RescanResponse | null>(null);
  const [isRescanning, setIsRescanning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterImpact, setFilterImpact] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const { announce } = useAnnounce();

  useEffect(() => {
    if (!auditId) {
      setLoading(false);
      setError("No audit_id provided. Navigate here from the Dashboard or Scorecard.");
      return;
    }

    const load = async () => {
      try {
        const [remData, auditData] = await Promise.all([
          api.getRemediations(auditId),
          api.getAudit(auditId),
        ]);
        setData(remData);
        setAuditViolations(
          (auditData.violations || []).map((v) => ({
            id: v.id,
            rule_id: v.rule_id,
            impact: v.impact,
            wcag_criterion: v.wcag_criterion,
            description: v.description,
            selector: v.selector,
          }))
        );
        announce(
          `Loaded ${remData.remediations.length} remediations for ${remData.portal_name || auditId}.`
        );
      } catch (err: any) {
        setError(err.message || "Failed to load remediations.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [auditId]);

  const handleUpdateItem = (updated: RemediationItem) => {
    if (!data) return;
    setData({
      ...data,
      remediations: data.remediations.map((r) =>
        r.id === updated.id ? updated : r
      ),
    });
  };

  /* Execute Re-scan */
  const handleExecuteRescan = async () => {
    if (!data) return;
    setIsRescanning(true);
    announce("Executing deterministic re-scan against accepted remediations...");
    try {
      // Collect IDs of items that are applied, verified, or proposed without blocking human review
      const appliedIds = data.remediations
        .filter((r) => r.verification_status !== "Needs human review")
        .map((r) => r.violation_id);

      const res = await api.rescanRemediations(auditId, appliedIds);
      setRescanResult(res);

      // Refresh remediations list to reflect "Re-scan passed" statuses
      const refreshed = await api.getRemediations(auditId);
      setData(refreshed);

      announce(
        `Re-scan complete. Score increased from ${res.before_score} to ${res.after_score} out of 100. ${res.resolved_count} violations resolved.`
      );
    } catch (err: any) {
      console.error("Re-scan failed:", err);
      announce("Re-scan execution failed.");
    } finally {
      setIsRescanning(false);
    }
  };

  const getViolation = (violationId: string) =>
    auditViolations.find((v) => v.id === violationId) || null;

  const filteredRemediations = (data?.remediations || []).filter((r) => {
    const v = getViolation(r.violation_id);
    const matchesImpact =
      filterImpact === "all" || v?.impact?.toLowerCase() === filterImpact;
    const matchesStatus =
      filterStatus === "all" || r.verification_status === filterStatus;
    return matchesImpact && matchesStatus;
  });

  const impactCounts = (data?.remediations || []).reduce(
    (acc, r) => {
      const v = getViolation(r.violation_id);
      const imp = v?.impact?.toLowerCase() || "minor";
      acc[imp] = (acc[imp] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  if (loading) {
    return (
      <div className="py-16 text-center space-y-4" role="status" aria-live="polite">
        <RefreshCw className="w-10 h-10 mx-auto animate-spin text-terracotta" aria-hidden="true" />
        <p className="font-serif text-xl font-bold text-ink dark:text-ink-dark">
          Loading remediations for {auditId}...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-16 space-y-6">
        <Alert variant="error" title="Remediation Load Error">
          {error}
        </Alert>
        <div className="text-center">
          <Link to="/dashboard">
            <Button variant="secondary" className="gap-2">
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to Dashboard</span>
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-8 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to="/dashboard"
              className="text-sm font-semibold text-peepal-600 dark:text-peepal-100 hover:underline inline-flex items-center gap-1 touch-target"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Dashboard
            </Link>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
            Remediation Workspace
          </h1>
          <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
            Portal-specific DOM repairs generated from stored violation data.
          </p>
        </div>
        <span className="text-xs bg-spruce-light text-spruce px-3 py-1 rounded-full border border-spruce/30 font-mono font-bold flex items-center gap-1.5 self-start">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          Layer 1 Active
        </span>
      </div>

      {/* Audit Summary Card */}
      {data && (
        <Card highlight={true} className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink dark:text-ink-dark">
                  {data.portal_name || auditId}
                </h2>
                <Badge variant="demo" label={data.tag} />
              </div>
              <p className="text-sm text-ink-muted dark:text-ink-light break-all">
                {data.url}
              </p>
              <p className="text-xs text-ink-muted italic">
                {data.snapshot_notice}
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-center">
                <span className="font-serif text-3xl font-bold text-ink dark:text-ink-dark">
                  {rescanResult ? rescanResult.after_score : data.score}
                </span>
                <span className="text-sm text-ink-muted">/100</span>
                <div className="mt-1">
                  <Badge
                    variant={
                      (rescanResult ? rescanResult.after_status : data.status_label) === "Compliant"
                        ? "success"
                        : (rescanResult ? rescanResult.after_status : data.status_label) === "Partially Accessible"
                        ? "serious"
                        : "critical"
                    }
                    label={rescanResult ? rescanResult.after_status : data.status_label}
                  />
                </div>
              </div>
              <div className="text-center border-l border-borderfriendly pl-4">
                <span className="font-serif text-3xl font-bold text-terracotta">
                  {rescanResult ? rescanResult.after_violations_count : data.total_violations}
                </span>
                <div className="text-xs text-ink-muted mt-1">
                  {rescanResult ? "Remaining" : "Violations"}
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Controlled Remediation Policy Notice */}
      <Alert variant="info" title="Controlled Remediation Policy">
        This workspace displays proposed DOM repairs quoting each portal&apos;s own elements.
        No text is invented: image-alt and labels require human input. Third-party public servers are never modified.
      </Alert>

      {/* Corrected Preview & Re-scan Action Card */}
      <Card className="space-y-4 border-2 border-peepal-300 dark:border-peepal-700 bg-peepal-50/40 dark:bg-peepal-950/20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-ink dark:text-ink-dark flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-peepal-700 dark:text-peepal-300" aria-hidden="true" />
              Corrected Preview &amp; Re-Scan Verification
            </h2>
            <p className="text-xs text-ink-muted dark:text-ink-light mt-1 max-w-xl">
              Apply accepted fixes to the portal snapshot and re-run deterministic scoring to measure compliance improvement.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={handleExecuteRescan}
            disabled={isRescanning}
            className="gap-2 bg-peepal-700 hover:bg-peepal-800 text-white shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${isRescanning ? "animate-spin" : ""}`} aria-hidden="true" />
            <span>{isRescanning ? "Computing Re-Scan..." : "Execute Re-Scan Verification"}</span>
          </Button>
        </div>

        {/* Re-scan results panel */}
        {rescanResult && (
          <div className="mt-4 p-4 rounded-xl bg-surface border border-peepal-300 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-borderfriendly pb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-peepal-800 dark:text-peepal-300">
                Deterministic Re-Scan Results (score-v1)
              </span>
              <span className="text-xs text-ink-muted italic">
                {rescanResult.snapshot_notice}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 rounded-lg bg-warm-light">
                <span className="text-[11px] text-ink-muted uppercase block font-bold">Before Score</span>
                <span className="font-serif text-2xl font-bold text-ink">{rescanResult.before_score}/100</span>
                <span className="block text-[11px] text-ink-muted">{rescanResult.before_status}</span>
              </div>
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-300">
                <span className="text-[11px] text-emerald-800 uppercase block font-bold">After Score</span>
                <span className="font-serif text-2xl font-bold text-emerald-700">{rescanResult.after_score}/100</span>
                <span className="block text-[11px] text-emerald-800 font-semibold">{rescanResult.after_status}</span>
              </div>
              <div className="p-3 rounded-lg bg-warm-light">
                <span className="text-[11px] text-ink-muted uppercase block font-bold">Resolved Issues</span>
                <span className="font-serif text-2xl font-bold text-peepal-700">{rescanResult.resolved_count}</span>
                <span className="block text-[11px] text-ink-muted">Fixes Applied</span>
              </div>
              <div className="p-3 rounded-lg bg-warm-light">
                <span className="text-[11px] text-ink-muted uppercase block font-bold">Remaining Issues</span>
                <span className="font-serif text-2xl font-bold text-terracotta">{rescanResult.remaining_count}</span>
                <span className="block text-[11px] text-ink-muted">Awaiting Action</span>
              </div>
            </div>

            <p className="text-xs font-mono text-ink-muted text-center pt-1">
              Formula: {rescanResult.formula}
            </p>
          </div>
        )}
      </Card>

      {/* Auditory CAPTCHA Alternative */}
      <AudioCaptchaPlayer />

      {/* Filter Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-bold text-ink dark:text-ink-dark">
            Violation Remediations ({filteredRemediations.length})
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {/* Impact filter */}
            <fieldset
              role="radiogroup"
              aria-label="Filter remediations by impact severity"
              className="flex items-center gap-1 bg-warm-light p-1 rounded-xl border border-warm text-xs"
            >
              <legend className="sr-only">Filter by impact</legend>
              <span className="text-xs font-semibold px-2 text-ink-muted">Impact:</span>
              {(["all", "critical", "serious", "moderate", "minor"] as const).map(
                (sev) => (
                  <button
                    key={sev}
                    type="button"
                    role="radio"
                    aria-checked={filterImpact === sev}
                    onClick={() => {
                      setFilterImpact(sev);
                      announce(`Filtering by ${sev} impact.`);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer ${
                      filterImpact === sev
                        ? "bg-surface text-terracotta shadow-xs border border-warm"
                        : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {sev}
                    {sev !== "all" && impactCounts[sev] ? ` (${impactCounts[sev]})` : ""}
                  </button>
                )
              )}
            </fieldset>

            {/* Status filter */}
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-surface border border-warm text-xs font-semibold text-ink"
              aria-label="Filter by verification status"
            >
              <option value="all">All Statuses</option>
              <option value="Needs human review">Needs human review</option>
              <option value="Proposed">Proposed</option>
              <option value="Applied in preview">Applied in preview</option>
              <option value="Re-scan passed">Re-scan passed</option>
              <option value="Resolved in sample data (simulated re-scan)">Resolved in sample data (simulated re-scan)</option>
              <option value="Manually verified">Manually verified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Remediation Cards */}
      <div className="space-y-4" aria-live="polite">
        {filteredRemediations.map((item) => (
          <RemediationCard
            key={item.id}
            item={item}
            violation={getViolation(item.violation_id)}
            isHighlighted={item.violation_id === highlightViolationId}
            onUpdate={handleUpdateItem}
          />
        ))}
        {filteredRemediations.length === 0 && (
          <Card className="text-center py-8">
            <p className="text-ink-muted">
              No remediations match the current filter criteria.
            </p>
          </Card>
        )}
      </div>

      {/* Source caption */}
      <p className="text-xs text-ink-muted dark:text-ink-light text-center italic">
        All remediations are generated from stored demo violation rows. These
        are proposed fixes for illustrative sample data, not modifications to
        any real website.
      </p>
    </div>
  );
};
