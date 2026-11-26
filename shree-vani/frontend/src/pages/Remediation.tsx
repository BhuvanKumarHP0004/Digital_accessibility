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
}> = ({ item, violation, isHighlighted }) => {
  const [expanded, setExpanded] = useState(isHighlighted);
  const [verified, setVerified] = useState(item.is_verified);
  const cardRef = useRef<HTMLDivElement>(null);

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
          <Badge
            variant={verified ? "success" : "live"}
            label={verified ? "Verified" : "Preview"}
          />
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
                Element Selector:
              </strong>
              <code>{selector}</code>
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
                  Original (Inaccessible)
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
                  Proposed Fix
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
              Why this fix is needed:
            </strong>
            {item.explanation}
          </div>

          {/* Verify button */}
          <div className="flex items-center gap-3 pt-1">
            <Button
              variant={verified ? "outline" : "primary"}
              size="sm"
              onClick={() => setVerified(!verified)}
              className="gap-2"
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>
                {verified ? "Verified ✓" : "Mark as Verified"}
              </span>
            </Button>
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterImpact, setFilterImpact] = useState<string>("all");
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

  const getViolation = (violationId: string) =>
    auditViolations.find((v) => v.id === violationId) || null;

  const filteredRemediations = (data?.remediations || []).filter((r) => {
    if (filterImpact === "all") return true;
    const v = getViolation(r.violation_id);
    return v?.impact?.toLowerCase() === filterImpact;
  });

  /* Count by impact for filter badges */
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
                Illustrative sample. Not an audit of any real website.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="text-center">
                <span className="font-serif text-3xl font-bold text-ink dark:text-ink-dark">
                  {data.score}
                </span>
                <span className="text-sm text-ink-muted">/100</span>
                <div className="mt-1">
                  <Badge
                    variant={
                      data.status_label === "Compliant"
                        ? "success"
                        : data.status_label === "Partially Accessible"
                        ? "serious"
                        : "critical"
                    }
                    label={data.status_label}
                  />
                </div>
              </div>
              <div className="text-center border-l border-borderfriendly pl-4">
                <span className="font-serif text-3xl font-bold text-terracotta">
                  {data.total_violations}
                </span>
                <div className="text-xs text-ink-muted mt-1">Violations</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Safety Notice */}
      <Alert variant="info" title="Controlled Remediation Policy">
        This workspace displays proposed DOM fixes generated from each portal's
        stored violation rows. Third-party public servers are never modified.
        Every fix quotes the portal's own element and HTML.
      </Alert>

      {/* Auditory CAPTCHA Alternative */}
      <AudioCaptchaPlayer />

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl font-bold text-ink dark:text-ink-dark">
          Violation Remediations ({filteredRemediations.length})
        </h2>

        <fieldset
          role="radiogroup"
          aria-label="Filter remediations by impact severity"
          className="flex items-center gap-1.5 bg-warm-light p-1 rounded-xl border border-warm"
        >
          <legend className="sr-only">Filter by impact</legend>
          <span
            className="text-xs font-semibold px-2 text-ink-muted"
            aria-hidden="true"
          >
            Filter:
          </span>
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
                className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer ${
                  filterImpact === sev
                    ? "bg-surface text-terracotta shadow-xs border border-warm"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {sev}
                {sev !== "all" && impactCounts[sev]
                  ? ` (${impactCounts[sev]})`
                  : sev === "all"
                  ? ` (${data?.remediations.length || 0})`
                  : ""}
              </button>
            )
          )}
        </fieldset>
      </div>

      {/* Remediation Cards */}
      <div className="space-y-4" aria-live="polite">
        {filteredRemediations.map((item) => (
          <RemediationCard
            key={item.id}
            item={item}
            violation={getViolation(item.violation_id)}
            isHighlighted={item.violation_id === highlightViolationId}
          />
        ))}
        {filteredRemediations.length === 0 && (
          <Card className="text-center py-8">
            <p className="text-ink-muted">
              No remediations match the current filter.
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
