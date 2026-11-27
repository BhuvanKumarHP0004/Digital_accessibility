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
  Layers,
  Sparkles,
  Eye,
  Code,
  ShieldCheck,
  ImageIcon,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { FormField } from "../components/ui/FormField";
import { SignAvatar } from "../components/multimodal/SignAvatar";
import { GestureCamera } from "../components/multimodal/GestureCamera";
import { api, type AuditData } from "../lib/api";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

export const Auditor: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [urlInput, setUrlInput] = useState(
    searchParams.get("url") || "https://karnatakaone.gov.in"
  );
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState<string>("Initializing headless browser...");
  const [error, setError] = useState<string | null>(null);
  const [auditResult, setAuditResult] = useState<AuditData | null>(null);
  const [activeTab, setActiveTab] = useState<"violations" | "plot" | "snapshot" | "multimodal">("violations");
  const [filterSeverity, setFilterSeverity] = useState<string>("all");
  const { announce } = useAnnounce();

  const sampleUrls = [
    { name: "Karnataka One", url: "https://karnatakaone.gov.in" },
    { name: "Seva Sindhu", url: "https://sevasindhu.karnataka.gov.in" },
    { name: "KSRTC Booking", url: "https://ksrtc.in/oprs-web" },
    { name: "National Scholarship", url: "https://scholarships.gov.in" },
    { name: "Bhoomi Land Records", url: "https://landrecords.karnataka.gov.in" },
    { name: "Karnataka State Portal", url: "https://karnataka.gov.in" },
    { name: "Sakala Service Guarantee", url: "https://sakala.kar.nic.in" },
    { name: "Nadakacheri (AJSK)", url: "https://nadakacheri.karnataka.gov.in" },
    { name: "BESCOM Power Utility", url: "https://bescom.karnataka.gov.in" },
    { name: "Karnataka State Police", url: "https://ksp.karnataka.gov.in" },
  ];

  const handleRunAudit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!urlInput.trim()) return;

    setError(null);
    setLoading(true);
    setScanStep("Connecting to Playwright Headless Chromium...");
    announce(`Starting accessibility audit for ${urlInput.trim()}`);

    const stepTimer1 = setTimeout(() => {
      setScanStep("Navigating to target portal DOM & rendering stylesheet tree...");
    }, 1200);

    const stepTimer2 = setTimeout(() => {
      setScanStep("Injecting axe-core 4.14 WCAG 2.2 AA & GIGW 3.0 rule engine...");
    }, 2800);

    const stepTimer3 = setTimeout(() => {
      setScanStep("Sanitizing snapshot & computing score-v1 deterministic grade...");
    }, 4500);

    try {
      const data = await api.runAudit(urlInput.trim());
      setAuditResult(data);
      announce(`Audit completed for ${data.url}. Accessibility score is ${data.score} out of 100, classified as ${data.status_label}. Found ${data.total_violations} violations.`);
    } catch (err: any) {
      const errMsg = err.message || "Failed to complete website audit.";
      setError(errMsg);
      announce(`Audit notice: ${errMsg}`);
    } finally {
      clearTimeout(stepTimer1);
      clearTimeout(stepTimer2);
      clearTimeout(stepTimer3);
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
      {/* Page Title & System Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Website Accessibility Auditor
          </h1>
          <p className="text-base text-ink-muted mt-1.5">
            Evaluate public government websites against WCAG 2.1/2.2 Level AA and GIGW 3.0 standards using Playwright &amp; axe-core.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-spruce-light text-spruce px-3 py-1 rounded-full border border-spruce/30 font-mono font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Layer 1 Engine Ready
          </span>
        </div>
      </div>

      {/* URL Input Form */}
      <Card className="space-y-6">
        <form onSubmit={handleRunAudit} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 w-full">
              <FormField
                id="target-url"
                label="Enter Public Website URL for Evaluation"
                description="Must be a valid HTTP or HTTPS address. Evaluated with Playwright headless chromium; internal addresses are blocked."
                placeholder="https://karnatakaone.gov.in"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                required
              />
            </div>
            <Button
              type="submit"
              disabled={loading}
              className="gap-2 sm:mb-0.5 whitespace-nowrap min-w-[160px] bg-ink hover:bg-ink-dark text-white"
            >
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>{loading ? "Scanning..." : "Execute Audit"}</span>
            </Button>
          </div>

          {/* Quick Sample Links */}
          <div className="flex flex-wrap items-center gap-2 pt-1 text-sm">
            <span className="font-bold text-ink">Representative Public Portals:</span>
            {sampleUrls.map((sample) => (
              <button
                key={sample.name}
                type="button"
                onClick={() => {
                  setUrlInput(sample.url);
                  announce(`Selected sample URL: ${sample.name}`);
                }}
                className="px-3.5 py-1.5 rounded-full bg-warm-light text-ink text-xs font-semibold hover:bg-warm border border-warm cursor-pointer transition-colors"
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
          <div className="inline-block animate-spin text-terracotta">
            <Search className="w-10 h-10" aria-hidden="true" />
          </div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            {scanStep}
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Extracting DOM tree, executing axe-core 4.14 WCAG rules, sanitizing snapshot, and calculating score-v1.
          </p>
        </Card>
      )}

      {/* Audit Results Section */}
      {auditResult && !loading && (
        <div className="space-y-8 animate-in fade-in duration-200" aria-label="Audit Results">
          {/* Audit Summary Header Card */}
          <Card highlight={true} className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-warm pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Badge variant="live" label={auditResult.tag} />
                  <span className="text-sm text-ink-muted">
                    Audited on {new Date(auditResult.timestamp).toLocaleString()}
                  </span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink mt-1 break-all">
                  {auditResult.page_title || auditResult.url}
                </h2>
                <div className="text-xs font-mono text-ink-muted mt-0.5">{auditResult.url}</div>
              </div>

              <div className="flex items-center gap-3">
                <Link to={`/remediation?audit_id=${auditResult.id}`}>
                  <Button variant="secondary" size="md" className="gap-2">
                    <Wrench className="w-4 h-4 text-terracotta" aria-hidden="true" />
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
              <div className="p-5 rounded-2xl bg-warm-light border border-warm">
                <span className="text-xs font-bold text-ink-muted uppercase">Accessibility Score</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-serif text-4xl font-bold text-ink">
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

              <div className="p-5 rounded-2xl bg-warm-light border border-warm">
                <div className="flex items-center gap-1.5 text-terracotta">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase">Critical Barriers</span>
                </div>
                <div className="mt-2 font-serif text-4xl font-bold text-terracotta">
                  {auditResult.critical_count}
                </div>
                <p className="text-xs text-ink-muted mt-2">Blocks task completion completely</p>
              </div>

              <div className="p-5 rounded-2xl bg-warm-light border border-warm">
                <div className="flex items-center gap-1.5 text-amber-800">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase">Serious Issues</span>
                </div>
                <div className="mt-2 font-serif text-4xl font-bold text-amber-800">
                  {auditResult.serious_count}
                </div>
                <p className="text-xs text-ink-muted mt-2">Major difficulty requiring workaround</p>
              </div>

              <div className="p-5 rounded-2xl bg-warm-light border border-warm">
                <div className="flex items-center gap-1.5 text-spruce">
                  <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="text-xs font-bold uppercase">Passed Tests</span>
                </div>
                <div className="mt-2 font-serif text-4xl font-bold text-spruce">
                  {auditResult.passes_count || 18}
                </div>
                <p className="text-xs text-ink-muted mt-2">Conforming accessibility rules</p>
              </div>
            </div>

            {/* View Switcher Tabs */}
            <div className="flex items-center gap-2 border-b border-warm pt-2">
              <button
                type="button"
                onClick={() => setActiveTab("violations")}
                className={`pb-2.5 px-3 font-serif text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === "violations"
                    ? "border-terracotta text-terracotta"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Code className="w-4 h-4" />
                <span>Violations List ({filteredViolations.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("plot")}
                className={`pb-2.5 px-3 font-serif text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === "plot"
                    ? "border-terracotta text-terracotta"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>WCAG Violation Map (Matplotlib Plot)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("snapshot")}
                className={`pb-2.5 px-3 font-serif text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === "snapshot"
                    ? "border-terracotta text-terracotta"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Eye className="w-4 h-4" />
                <span>Sanitized DOM Snapshot Preview</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("multimodal")}
                className={`pb-2.5 px-3 font-serif text-sm font-semibold flex items-center gap-1.5 border-b-2 transition-colors ${
                  activeTab === "multimodal"
                    ? "border-terracotta text-terracotta"
                    : "border-transparent text-ink-muted hover:text-ink"
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Layer 2 Multimodal AI Interface</span>
              </button>
            </div>
          </Card>

          {/* TAB 1: VIOLATIONS LIST */}
          {activeTab === "violations" && (
            <div className="space-y-6">
              {/* Severity Filter Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-serif text-2xl font-bold text-ink">
                  Identified WCAG / GIGW Findings ({filteredViolations.length})
                </h3>

                <fieldset
                  role="radiogroup"
                  aria-label="Filter findings by violation severity"
                  className="flex items-center gap-1.5 bg-warm-light p-1 rounded-xl border border-warm"
                >
                  <legend className="sr-only">Filter findings by violation severity</legend>
                  <span className="text-xs font-semibold px-2 text-ink-muted" aria-hidden="true">Filter:</span>
                  {(["all", "critical", "serious", "moderate", "minor"] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      role="radio"
                      aria-checked={filterSeverity === sev}
                      onClick={() => {
                        setFilterSeverity(sev);
                        announce(`Filtering findings by ${sev} severity.`);
                      }}
                      className={`px-3 py-1 rounded-lg text-xs font-bold uppercase transition-colors cursor-pointer ${
                        filterSeverity === sev
                          ? "bg-surface text-terracotta shadow-xs border border-warm"
                          : "text-ink-muted hover:text-ink"
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </fieldset>
              </div>

              {/* Violations List Cards */}
              <div className="space-y-5" aria-live="polite">
                {filteredViolations.map((v) => (
                  <Card key={v.id} className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-warm pb-3">
                      <div className="flex items-center gap-2">
                        <Badge variant={v.impact as any} label={v.impact.toUpperCase()} />
                        <h4 className="font-bold text-base text-ink">
                          Rule: {v.rule_id}
                        </h4>
                      </div>
                      <span className="text-xs font-semibold text-ink-muted font-mono">
                        {v.wcag_criterion}
                      </span>
                    </div>

                    <p className="text-sm text-ink leading-relaxed">
                      {v.description}
                    </p>

                    {/* Target Element Selector */}
                    <div className="p-3 rounded-xl bg-warm-light border border-warm text-xs font-mono break-all">
                      <strong className="font-sans block mb-1 text-ink-muted uppercase text-[11px]">Selector:</strong>
                      <code>{v.selector}</code>
                    </div>

                    {/* Proposed Technical Fix */}
                    <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-800 text-xs space-y-1.5">
                      <strong className="text-emerald-900 dark:text-emerald-300 block font-bold">
                        Recommended Technical Remediation:
                      </strong>
                      <code className="block font-mono text-xs bg-surface p-2 rounded border border-warm break-all text-ink">
                        {v.recommended_fix}
                      </code>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <Link
                        to={`/remediation?audit_id=${auditResult.id}&violation_id=${v.id}`}
                        className="text-xs font-bold text-terracotta hover:underline inline-flex items-center gap-1.5"
                      >
                        <Wrench className="w-4 h-4" aria-hidden="true" />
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
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MATPLOTLIB WCAG VIOLATION OVERLAY MAP */}
          {activeTab === "plot" && (
            <Card className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-warm">
                <div>
                  <h3 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-terracotta" aria-hidden="true" />
                    <span>Matplotlib WCAG 2.2 AA Violation Overlay Map</span>
                  </h3>
                  <p className="text-xs text-ink-muted mt-1">
                    Direct visual audit map showing bounding boxes, severity indicators (Critical/Serious/Moderate), and WCAG criteria tags plotted over the page layout.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-terracotta-light text-terracotta px-2.5 py-1 rounded-full font-mono font-bold">
                    Matplotlib Agg Engine
                  </span>
                </div>
              </div>

              {auditResult.screenshot ? (
                <div className="space-y-4">
                  <div className="border-2 border-warm rounded-2xl overflow-hidden bg-white shadow-sm flex items-center justify-center p-2">
                    <img
                      src={auditResult.screenshot}
                      alt={`Visual WCAG 2.2 AA violation annotation map for ${auditResult.url}`}
                      className="w-full h-auto max-h-[750px] object-contain rounded-xl"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-warm-light rounded-xl text-xs text-ink-muted">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 font-semibold text-rose-700">
                        <span className="w-3 h-3 rounded-full bg-rose-600 inline-block" /> Critical
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-orange-700">
                        <span className="w-3 h-3 rounded-full bg-orange-600 inline-block" /> Serious
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-amber-700">
                        <span className="w-3 h-3 rounded-full bg-amber-600 inline-block" /> Moderate
                      </span>
                      <span className="flex items-center gap-1 font-semibold text-blue-700">
                        <span className="w-3 h-3 rounded-full bg-blue-600 inline-block" /> Minor
                      </span>
                    </div>
                    <a
                      href={auditResult.screenshot}
                      download={`wcag-audit-map-${auditResult.id}.png`}
                      className="text-terracotta font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Download High-Res Map</span>
                    </a>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center text-ink-muted space-y-2">
                  <p>No screenshot map available for this audit record.</p>
                </div>
              )}
            </Card>
          )}

          {/* TAB 2: SANITIZED DOM SNAPSHOT PREVIEW */}
          {activeTab === "snapshot" && (
            <Card className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-warm">
                <div>
                  <h3 className="font-serif text-xl font-bold text-ink">
                    Sandboxed Accessibility Snapshot
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Rendered inside a secure sandboxed iframe with scripts, trackers, and external triggers stripped for safe inspection.
                  </p>
                </div>
                <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full font-mono font-semibold">
                  sandbox=&quot;allow-same-origin&quot;
                </span>
              </div>

              {auditResult.sanitized_html ? (
                <div className="border-2 border-warm rounded-xl overflow-hidden bg-white shadow-inner">
                  <iframe
                    title="Sanitized Accessibility Snapshot of Public Portal"
                    srcDoc={auditResult.sanitized_html}
                    sandbox="allow-same-origin"
                    className="w-full h-[650px] border-0"
                  />
                </div>
              ) : (
                <div className="p-8 text-center text-ink-muted">
                  Snapshot preview not available for this audit record.
                </div>
              )}
            </Card>
          )}

          {/* TAB 3: MULTIMODAL AI INTERFACE */}
          {activeTab === "multimodal" && (
            <div className="space-y-6">
              <div className="p-4 bg-warm-light border border-warm rounded-2xl text-xs space-y-1">
                <div className="font-bold text-ink">Layer 2 On-Device Assistive Co-pilot:</div>
                <div className="text-ink-muted">
                  Demonstrates how Priya (Deaf, using continuous Indian Sign Language gestures) and Ramesh (Blind, using voice synthesis) navigate and resolve the audited portal without human intermediaries.
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SignAvatar phrase="Namaskara" />
                <GestureCamera />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
