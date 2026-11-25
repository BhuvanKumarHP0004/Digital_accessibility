import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  AlertCircle,
  AlertTriangle,
  Info,
  CheckCircle2,
  Download,
  Wrench,
  ShieldAlert,
  ShieldCheck,
  FileText,
  Filter,
  ExternalLink,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { FormField } from "../components/ui/FormField";
import { api, AuditData } from "../lib/api";

export const Auditor: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [urlInput, setUrlInput] = useState(
    searchParams.get("url") || "https://karnatakaone.gov.in"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditData | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");

  const sampleUrls = [
    { name: "Karnataka One", url: "https://karnatakaone.gov.in" },
    { name: "Seva Sindhu", url: "https://sevasindhu.karnataka.gov.in" },
    { name: "KSRTC Bus Booking", url: "https://ksrtc.in/oprs-web" },
    { name: "National Scholarship", url: "https://scholarships.gov.in" },
  ];

  const handleRunAudit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    setError(null);
    setLoading(true);

    try {
      const data = await api.runAudit(urlInput.trim());
      setAuditResult(data);
    } catch (err: any) {
      setError(err.message || "Failed to complete website audit.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // If URL query param was provided, trigger initial audit
    if (searchParams.get("url")) {
      handleRunAudit();
    }
  }, []);

  const filteredViolations = (auditResult?.violations || []).filter((v) => {
    if (filterSeverity === "all") return true;
    return v.impact.toLowerCase() === filterSeverity.toLowerCase();
  });

  return (
    <div className="space-y-10 py-6 text-left">
      {/* Page Title */}
      <div>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          Website Accessibility Auditor
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-1">
          Evaluate public websites against WCAG 2.1/2.2 Level AA and GIGW 3.0 guidelines.
        </p>
      </div>

      {/* URL Input Form */}
      <Card className="space-y-6">
        <form onSubmit={handleRunAudit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <FormField
                id="target-url"
                label="Enter Public Website URL"
                description="Must be a valid HTTP/HTTPS address. Internal loopbacks and private IP addresses are blocked."
                placeholder="https://example.gov.in"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="gap-2 sm:mb-0.5 whitespace-nowrap min-w-[140px]"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>{loading ? "Scanning..." : "Start Audit"}</span>
            </Button>
          </div>

          {/* Quick Sample Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
            <span className="font-semibold text-ink-muted">Quick test samples:</span>
            {sampleUrls.map((sample) => (
              <button
                key={sample.name}
                type="button"
                onClick={() => setUrlInput(sample.url)}
                className="px-3 py-1 rounded-full bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark text-xs font-semibold hover:bg-surface-hover border border-borderfriendly dark:border-borderfriendly-dark cursor-pointer touch-target"
              >
                {sample.name}
              </button>
            ))}
          </div>
        </form>

        {error && (
          <Alert variant="error" title="Audit Blocked / Execution Notice">
            {error}
          </Alert>
        )}
      </Card>

      {/* Loading Progress State */}
      {loading && (
        <Card className="text-center py-12 space-y-4">
          <div className="inline-block animate-spin text-peepal-500">
            <Search className="w-10 h-10" />
          </div>
          <h3 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
            Scanning website DOM structure...
          </h3>
          <p className="text-sm text-ink-muted dark:text-ink-light max-w-md mx-auto">
            Executing headless browser snapshot, injecting axe-core ruleset, and testing against WCAG 2.1/2.2 criteria.
          </p>
        </Card>
      )}

      {/* Audit Results Section */}
      {auditResult && !loading && (
        <div className="space-y-8 animate-in fade-in duration-200">
          {/* Audit Summary Header Card */}
          <Card highlight={true} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-borderfriendly dark:border-borderfriendly-dark pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="demo" label={auditResult.tag} />
                  <span className="text-xs text-ink-muted">
                    Audited on {new Date(auditResult.timestamp).toLocaleString()}
                  </span>
                </div>
                <h2 className="font-fraunces text-xl sm:text-2xl font-bold text-ink dark:text-ink-dark mt-1 break-all">
                  {auditResult.url}
                </h2>
              </div>

              <div className="flex items-center gap-3">
                <Link to={`/remediation?audit_id=${auditResult.id}`}>
                  <Button variant="secondary" size="md" className="gap-2">
                    <Wrench className="w-4 h-4 text-peepal-500" />
                    <span>Inspect Remediation</span>
                  </Button>
                </Link>
                <a
                  href={`http://localhost:8000/api/reports/${auditResult.id}?format=csv`}
                  download
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="outline" size="md" className="gap-2">
                    <Download className="w-4 h-4" />
                    <span>Export CSV</span>
                  </Button>
                </a>
              </div>
            </div>

            {/* Score & POUR Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-xs font-bold text-ink-muted uppercase">Accessibility Score</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
                    {auditResult.score}
                  </span>
                  <span className="text-xs text-ink-muted">/ 100</span>
                </div>
                <div className="mt-2">
                  <Badge
                    variant={
                      auditResult.status_label === "Compliant"
                        ? "success"
                        : auditResult.status_label === "Partially Accessible"
                        ? "serious"
                        : "critical"
                    }
                    label={auditResult.status_label}
                  />
                </div>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-xs font-bold text-terracotta uppercase">Critical Barriers</span>
                <div className="mt-2 font-fraunces text-4xl font-bold text-terracotta">
                  {auditResult.critical_count}
                </div>
                <p className="text-xs text-ink-muted mt-2">Blocks task completion completely</p>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-xs font-bold text-amber-800 uppercase">Serious Issues</span>
                <div className="mt-2 font-fraunces text-4xl font-bold text-amber-700">
                  {auditResult.serious_count}
                </div>
                <p className="text-xs text-ink-muted mt-2">Major difficulty requiring workaround</p>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-xs font-bold text-blue-800 uppercase">Moderate / Minor</span>
                <div className="mt-2 font-fraunces text-4xl font-bold text-blue-700">
                  {auditResult.moderate_count + auditResult.minor_count}
                </div>
                <p className="text-xs text-ink-muted mt-2">Contrast, labels and semantic elements</p>
              </div>
            </div>
          </Card>

          {/* Severity Filter Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              Identified Accessibility Findings ({filteredViolations.length})
            </h3>

            <div className="flex items-center gap-1.5 bg-softfill dark:bg-softfill-dark p-1 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark">
              <span className="text-xs font-semibold px-2 text-ink-muted">Filter:</span>
              {(["all", "critical", "serious", "moderate", "minor"] as const).map((sev) => (
                <button
                  key={sev}
                  onClick={() => setFilterSeverity(sev)}
                  className={`px-3 py-1 rounded-full text-xs font-bold uppercase transition-colors touch-target ${
                    filterSeverity === sev
                      ? "bg-surface dark:bg-surface-dark text-peepal-500 shadow-sm border border-borderfriendly"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
          </div>

          {/* Violations List */}
          <div className="space-y-4">
            {filteredViolations.map((v) => (
              <Card key={v.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant={v.impact as any} label={v.impact.toUpperCase()} />
                    <span className="font-bold text-base text-ink dark:text-ink-dark">
                      Rule: {v.rule_id}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-ink-muted">
                    {v.wcag_criterion}
                  </span>
                </div>

                <p className="text-base text-ink dark:text-ink-dark leading-relaxed">
                  {v.description}
                </p>

                {/* Target Element Selector */}
                <div className="p-3 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly text-xs font-mono break-all">
                  <strong className="font-sans block mb-1 text-ink-muted uppercase">Selector:</strong>
                  <code>{v.selector}</code>
                </div>

                {/* Proposed Technical Fix */}
                <div className="p-3.5 rounded-friendly bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-500/30 text-sm space-y-1">
                  <strong className="text-peepal-700 dark:text-peepal-100 block">
                    Recommended Technical Remediation:
                  </strong>
                  <code className="block font-mono text-xs bg-surface dark:bg-surface-dark p-2 rounded border border-borderfriendly break-all">
                    {v.recommended_fix}
                  </code>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Link
                    to={`/remediation?audit_id=${auditResult.id}&violation_id=${v.id}`}
                    className="text-sm font-semibold text-peepal-600 dark:text-peepal-100 hover:underline inline-flex items-center gap-1"
                  >
                    <Wrench className="w-4 h-4" />
                    <span>Open in Remediation Workspace</span>
                  </Link>

                  {v.help_url && (
                    <a
                      href={v.help_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-ink-muted hover:underline inline-flex items-center gap-1"
                    >
                      <span>Axe Documentation</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
