import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import {
  Search,
  Download,
  Wrench,
  ExternalLink,
  AlertCircle,
  AlertTriangle,
  Info,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { FormField } from "../components/ui/FormField";
import { api, type AuditData } from "../lib/api";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

export const Auditor: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [urlInput, setUrlInput] = useState(
    searchParams.get("url") || "https://karnatakaone.gov.in"
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditData | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const { announce } = useAnnounce();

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
    announce(`Starting accessibility audit for ${urlInput.trim()}`);

    try {
      const data = await api.runAudit(urlInput.trim());
      setAuditResult(data);
      announce(`Audit completed for ${data.url}. Accessibility score is ${data.score} out of 100, classified as ${data.status_label}. Found ${data.total_violations} violations.`);
    } catch (err: any) {
      const errMsg = err.message || "Failed to complete website audit.";
      setError(errMsg);
      announce(`Audit failed: ${errMsg}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get("url")) {
      handleRunAudit();
    }
  }, []);

  const filteredViolations = (auditResult?.violations || []).filter((v) => {
    if (filterSeverity === "all") return true;
    return v.impact.toLowerCase() === filterSeverity.toLowerCase();
  });

  return (
    <div className="space-y-10 py-8 text-left">
      {/* Page Title */}
      <div>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          Website Accessibility Auditor
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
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
                description="Must be a valid HTTP or HTTPS address. Internal loopback and private IP addresses are rejected for security."
                placeholder="https://example.gov.in"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="gap-2 sm:mb-0.5 whitespace-nowrap min-w-[150px]"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>{loading ? "Scanning..." : "Start Audit"}</span>
            </Button>
          </div>

          {/* Quick Sample Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
            <span className="font-bold text-ink dark:text-ink-dark">Quick test samples:</span>
            {sampleUrls.map((sample) => (
              <button
                key={sample.name}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  announce(`Selected sample URL: ${sample.name}`);
                }}
                className="px-3.5 py-1.5 rounded-full bg-softfill dark:bg-softfill-dark text-ink dark:text-ink-dark text-sm font-semibold hover:bg-surface-hover border border-borderfriendly dark:border-borderfriendly-dark cursor-pointer touch-target"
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
        <Card className="text-center py-12 space-y-4" role="status" aria-live="polite">
          <div className="inline-block animate-spin text-peepal-500">
            <Search className="w-10 h-10" aria-hidden="true" />
          </div>
          <h2 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
            Scanning website DOM structure...
          </h2>
          <p className="text-base text-ink-muted dark:text-ink-light max-w-md mx-auto">
            Executing headless browser snapshot, injecting axe-core ruleset, and testing against WCAG 2.1/2.2 criteria.
          </p>
        </Card>
      )}

      {/* Audit Results Section */}
      {auditResult && !loading && (
        <div className="space-y-8 animate-in fade-in duration-200" aria-label="Audit Results">
          {/* Audit Summary Header Card */}
          <Card highlight={true} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-borderfriendly dark:border-borderfriendly-dark pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="demo" label={auditResult.tag} />
                  <span className="text-sm text-ink-muted">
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
                    <Wrench className="w-4 h-4 text-peepal-500" aria-hidden="true" />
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
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>Export CSV</span>
                  </Button>
                </a>
              </div>
            </div>

            {/* Score & POUR Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-5 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-sm font-bold text-ink-muted uppercase">Accessibility Score</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
                    {auditResult.score}
                  </span>
                  <span className="text-sm text-ink-muted">/ 100</span>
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

              <div className="p-5 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <div className="flex items-center gap-1.5 text-terracotta">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold uppercase">Critical Barriers</span>
                </div>
                <div className="mt-2 font-fraunces text-4xl font-bold text-terracotta">
                  {auditResult.critical_count}
                </div>
                <p className="text-sm text-ink-muted mt-2">Blocks task completion completely</p>
              </div>

              <div className="p-5 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-400">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold uppercase">Serious Issues</span>
                </div>
                <div className="mt-2 font-fraunces text-4xl font-bold text-amber-800 dark:text-amber-400">
                  {auditResult.serious_count}
                </div>
                <p className="text-sm text-ink-muted mt-2">Major difficulty requiring workaround</p>
              </div>

              <div className="p-5 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly dark:border-borderfriendly-dark">
                <div className="flex items-center gap-1.5 text-blue-800 dark:text-blue-400">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-sm font-bold uppercase">Moderate / Minor</span>
                </div>
                <div className="mt-2 font-fraunces text-4xl font-bold text-blue-800 dark:text-blue-400">
                  {auditResult.moderate_count + auditResult.minor_count}
                </div>
                <p className="text-sm text-ink-muted mt-2">Contrast, labels and structure</p>
              </div>
            </div>
          </Card>

          {/* Severity Filter Controls (Accessible radiogroup WCAG 4.1.2) */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              Identified Accessibility Findings ({filteredViolations.length})
            </h2>

            <fieldset
              role="radiogroup"
              aria-label="Filter findings by violation severity"
              className="flex items-center gap-1.5 bg-softfill dark:bg-softfill-dark p-1 rounded-friendly border border-borderfriendly dark:border-borderfriendly-dark"
            >
              <legend className="sr-only">Filter findings by violation severity</legend>
              <span className="text-sm font-semibold px-2 text-ink-muted" aria-hidden="true">Filter:</span>
              {(["all", "critical", "serious", "moderate", "minor"] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  role="radio"
                  aria-checked={filterSeverity === sev}
                  onClick={() => {
                    setFilterSeverity(sev);
                    announce(`Filtering findings by ${sev} severity. Showing ${
                      (auditResult?.violations || []).filter(v => sev === "all" || v.impact.toLowerCase() === sev).length
                    } issues.`);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-sm font-bold uppercase transition-colors touch-target cursor-pointer ${
                    filterSeverity === sev
                      ? "bg-surface dark:bg-surface-dark text-peepal-500 shadow-sm border border-borderfriendly"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {sev}
                </button>
              ))}
            </fieldset>
          </div>

          {/* Violations List */}
          <div className="space-y-5" aria-live="polite">
            {filteredViolations.map((v) => (
              <Card key={v.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={v.impact as any} label={v.impact.toUpperCase()} />
                    <h3 className="font-bold text-base text-ink dark:text-ink-dark">
                      Rule: {v.rule_id}
                    </h3>
                  </div>
                  <span className="text-sm font-semibold text-ink-muted">
                    {v.wcag_criterion}
                  </span>
                </div>

                <p className="text-base text-ink dark:text-ink-dark leading-relaxed">
                  {v.description}
                </p>

                {/* Target Element Selector */}
                <div className="p-3.5 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly text-sm font-mono break-all">
                  <strong className="font-sans block mb-1 text-ink-muted uppercase text-xs">Selector:</strong>
                  <code>{v.selector}</code>
                </div>

                {/* Proposed Technical Fix */}
                <div className="p-4 rounded-friendly bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-500/40 text-sm space-y-1.5">
                  <strong className="text-peepal-700 dark:text-peepal-100 block font-bold">
                    Recommended Technical Remediation:
                  </strong>
                  <code className="block font-mono text-sm bg-surface dark:bg-surface-dark p-2.5 rounded border border-borderfriendly break-all text-ink dark:text-ink-dark">
                    {v.recommended_fix}
                  </code>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Link
                    to={`/remediation?audit_id=${auditResult.id}&violation_id=${v.id}`}
                    className="text-sm font-bold text-peepal-600 dark:text-peepal-100 hover:underline inline-flex items-center gap-1.5 touch-target"
                  >
                    <Wrench className="w-4 h-4" aria-hidden="true" />
                    <span>Open in Remediation Workspace</span>
                  </Link>

                  {v.help_url && (
                    <a
                      href={v.help_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm text-ink-muted hover:underline inline-flex items-center gap-1.5 touch-target"
                    >
                      <span>Axe Documentation</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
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
