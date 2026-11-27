import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Eye,
  Sparkles,
  FileCode2,
  ImageIcon,
  ListFilter,
  Download,
  Info,
  Layers,
  ArrowRight,
  Globe,
} from "lucide-react";
import { api, AuditData, API_BASE } from "../lib/api";
import { cn } from "../lib/utils";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

interface LocalSite {
  key: string;
  id: string;
  name: string;
  url: string;
  sector: string;
  source: string;
}

export const LocalResourceAuditor: React.FC = () => {
  const [sites, setSites] = useState<LocalSite[]>([]);
  const [selectedKey, setSelectedKey] = useState<string>("karnatakaone");
  const [loadingSites, setLoadingSites] = useState<boolean>(true);
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<AuditData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"problem" | "plot" | "solution" | "violations">("problem");
  const [filterImpact, setFilterImpact] = useState<string>("all");
  const { announce } = useAnnounce();

  // Load list of local sites on mount
  useEffect(() => {
    async function fetchSites() {
      try {
        setLoadingSites(true);
        const data = await api.getLocalSites();
        setSites(data);
        if (data.length > 0) {
          const initialKey = data[0].key;
          setSelectedKey(initialKey);
          runAudit(initialKey);
        }
      } catch (err: any) {
        setError(err.message || "Failed to load local resource sites.");
      } finally {
        setLoadingSites(false);
      }
    }
    fetchSites();
  }, []);

  const runAudit = async (key: string) => {
    try {
      setLoadingAudit(true);
      setError(null);
      announce(`Running accessibility audit on local website snapshot: ${key}`);
      const data = await api.auditLocalSite(key);
      setAuditResult(data);
      announce(
        `Audit complete for ${data.page_title || key}. Score: ${data.score}/100. Violations found: ${data.total_violations}.`
      );
    } catch (err: any) {
      setError(err.message || `Failed to audit local resource '${key}'`);
      announce(`Audit failed: ${err.message}`);
    } finally {
      setLoadingAudit(false);
    }
  };

  const handleSelectSite = (key: string) => {
    setSelectedKey(key);
    runAudit(key);
  };

  const currentSite = sites.find((s) => s.key === selectedKey);

  const filteredViolations = (auditResult?.violations || []).filter((v) => {
    if (filterImpact === "all") return true;
    return v.impact.toLowerCase() === filterImpact.toLowerCase();
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-spruce bg-spruce-light border-spruce/30";
    if (score >= 50) return "text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800";
    return "text-terracotta bg-terracotta-light border-terracotta/30";
  };

  const getImpactBadge = (impact: string) => {
    const imp = impact.toLowerCase();
    if (imp === "critical") {
      return "bg-terracotta-light text-terracotta border-terracotta/30 font-bold";
    }
    if (imp === "serious") {
      return "bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800";
    }
    if (imp === "moderate") {
      return "bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800";
    }
    return "bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-300 dark:border-stone-700";
  };

  return (
    <div className="space-y-8 py-8 text-left">
      {/* Page Title & Context Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-warm/40 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs bg-warm-light dark:bg-stone-800 text-ink-muted px-2.5 py-0.5 rounded-full border border-warm font-mono font-medium flex items-center gap-1.5">
              <FileCode2 className="w-3.5 h-3.5 text-terracotta" aria-hidden="true" />
              Local Resource Snapshots Repository
            </span>
            <span className="text-xs bg-spruce-light text-spruce px-2.5 py-0.5 rounded-full border border-spruce/30 font-mono font-semibold">
              10 State Portals Audited
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Local Websites WCAG Audit &amp; Remediation
          </h1>
          <p className="text-base text-ink-muted mt-2 max-w-4xl">
            Evaluate real government website snapshot resources stored locally. Inspect accessibility failures in the original HTML <strong>Problem Preview</strong>, view axe-core bounding-box violation overlays rendered by <strong>Matplotlib</strong>, and experience live compliant fixes in the <strong>Solution Preview</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => runAudit(selectedKey)}
            disabled={loadingAudit}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-paper-card dark:bg-stone-800 border border-warm hover:border-terracotta text-sm font-medium transition-colors disabled:opacity-50"
            aria-label="Re-run audit for current website"
          >
            <RefreshCw className={cn("w-4 h-4 text-terracotta", loadingAudit && "animate-spin")} />
            <span>Re-Audit</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Left Sites Selector + Right Audit & Previews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: 10 Local Sites List */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold tracking-wide uppercase text-ink-muted flex items-center gap-2">
              <Globe className="w-4 h-4 text-terracotta" />
              Website Resources ({sites.length})
            </h2>
            <span className="text-xs text-ink-muted font-mono">resourcees/</span>
          </div>

          {loadingSites ? (
            <div className="p-8 text-center bg-paper-card dark:bg-stone-900 border border-warm rounded-xl animate-pulse">
              <p className="text-sm text-ink-muted">Loading local website packages...</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[700px] overflow-y-auto pr-1" role="radiogroup" aria-label="Local Website Resources">
              {sites.map((site) => {
                const isSelected = site.key === selectedKey;
                return (
                  <button
                    key={site.key}
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => handleSelectSite(site.key)}
                    className={cn(
                      "w-full text-left p-3.5 rounded-xl border transition-all flex flex-col gap-1.5 focus:outline-none focus:ring-2 focus:ring-terracotta",
                      isSelected
                        ? "bg-terracotta/5 border-terracotta shadow-sm"
                        : "bg-paper-card dark:bg-stone-900 border-warm hover:border-warm-dark dark:hover:border-stone-700"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className={cn("font-medium text-sm line-clamp-1", isSelected ? "text-terracotta font-semibold" : "text-ink")}>
                        {site.name}
                      </span>
                      <span className="text-[11px] px-2 py-0.5 rounded bg-warm-light dark:bg-stone-800 text-ink-muted border border-warm font-mono shrink-0">
                        {site.sector}
                      </span>
                    </div>
                    <span className="text-xs text-ink-muted truncate font-mono">
                      {site.url}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Active Website Audit, Previews & Matplotlib Map */}
        <div className="lg:col-span-8 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-terracotta-light border border-terracotta/30 text-terracotta flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-sm">Audit Notice</h3>
                <p className="text-sm mt-0.5">{error}</p>
              </div>
            </div>
          )}

          {/* Active Site Header & Score Summary */}
          {auditResult && !loadingAudit && (
            <div className="bg-paper-card dark:bg-stone-900 border border-warm rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-warm/40 pb-5">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-serif font-bold text-ink">
                      {auditResult.page_title || currentSite?.name}
                    </h2>
                  </div>
                  <a
                    href={auditResult.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-ink-muted hover:text-terracotta font-mono flex items-center gap-1 mt-1 transition-colors"
                  >
                    {auditResult.url}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <div className={cn("px-4 py-2 rounded-xl border flex items-center gap-3", getScoreColor(auditResult.score))}>
                    <div className="text-right">
                      <div className="text-xs font-semibold uppercase tracking-wider">Score</div>
                      <div className="text-xs font-medium">{auditResult.status_label}</div>
                    </div>
                    <div className="text-3xl font-serif font-black">
                      {auditResult.score}
                    </div>
                  </div>
                </div>
              </div>

              {/* Breakdown Metric Tiles */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-terracotta-light/40 border border-terracotta/20 flex flex-col">
                  <span className="text-xs font-medium text-terracotta">Critical</span>
                  <span className="text-2xl font-bold text-terracotta font-mono mt-1">
                    {auditResult.critical_count}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-800 flex flex-col">
                  <span className="text-xs font-medium text-amber-800 dark:text-amber-300">Serious</span>
                  <span className="text-2xl font-bold text-amber-800 dark:text-amber-300 font-mono mt-1">
                    {auditResult.serious_count}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex flex-col">
                  <span className="text-xs font-medium text-blue-700 dark:text-blue-300">Moderate</span>
                  <span className="text-2xl font-bold text-blue-700 dark:text-blue-300 font-mono mt-1">
                    {auditResult.moderate_count}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-warm-light dark:bg-stone-800 border border-warm flex flex-col">
                  <span className="text-xs font-medium text-ink-muted">Minor</span>
                  <span className="text-2xl font-bold text-ink font-mono mt-1">
                    {auditResult.minor_count}
                  </span>
                </div>
              </div>
            </div>
          )}

          {loadingAudit && (
            <div className="bg-paper-card dark:bg-stone-900 border border-warm rounded-2xl p-12 text-center space-y-4">
              <RefreshCw className="w-8 h-8 text-terracotta animate-spin mx-auto" />
              <div>
                <h3 className="font-semibold text-ink text-base">Auditing Local Snapshot</h3>
                <p className="text-sm text-ink-muted mt-1 max-w-md mx-auto">
                  Running axe-core 4.14 rule engine against local DOM snapshot and generating Matplotlib WCAG violation overlay map...
                </p>
              </div>
            </div>
          )}

          {/* Tab Navigation for Problem / Solution / Matplotlib Map / Violations */}
          {!loadingAudit && auditResult && (
            <div className="bg-paper-card dark:bg-stone-900 border border-warm rounded-2xl overflow-hidden shadow-sm">
              <div className="flex border-b border-warm bg-warm-light/50 dark:bg-stone-800/50 p-1.5 gap-1.5 overflow-x-auto">
                <button
                  onClick={() => setActiveTab("problem")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0",
                    activeTab === "problem"
                      ? "bg-paper dark:bg-stone-900 text-terracotta shadow-xs border border-warm font-semibold"
                      : "text-ink-muted hover:text-ink hover:bg-warm/30"
                  )}
                >
                  <Eye className="w-4 h-4 text-terracotta" />
                  <span>Problem Preview (Original)</span>
                </button>

                <button
                  onClick={() => setActiveTab("plot")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0",
                    activeTab === "plot"
                      ? "bg-paper dark:bg-stone-900 text-terracotta shadow-xs border border-warm font-semibold"
                      : "text-ink-muted hover:text-ink hover:bg-warm/30"
                  )}
                >
                  <ImageIcon className="w-4 h-4 text-terracotta" />
                  <span>WCAG Violation Map (Matplotlib)</span>
                </button>

                <button
                  onClick={() => setActiveTab("solution")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0",
                    activeTab === "solution"
                      ? "bg-paper dark:bg-stone-900 text-spruce shadow-xs border border-warm font-semibold"
                      : "text-ink-muted hover:text-ink hover:bg-warm/30"
                  )}
                >
                  <Sparkles className="w-4 h-4 text-spruce" />
                  <span>Solution Preview (Remediated)</span>
                </button>

                <button
                  onClick={() => setActiveTab("violations")}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all shrink-0",
                    activeTab === "violations"
                      ? "bg-paper dark:bg-stone-900 text-ink shadow-xs border border-warm font-semibold"
                      : "text-ink-muted hover:text-ink hover:bg-warm/30"
                  )}
                >
                  <Layers className="w-4 h-4" />
                  <span>Violation Details ({auditResult.total_violations})</span>
                </button>
              </div>

              {/* Tab 1: Problem Preview (Original HTML) */}
              {activeTab === "problem" && (
                <div className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-xs">
                    <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-medium">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Original Portal Snapshot: Rendered with complete original CSS stylesheets &amp; images to inspect accessibility barriers in context.</span>
                    </div>
                    <a
                      href={api.getLocalProblemPreviewUrl(selectedKey)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-stone-800 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 hover:bg-amber-100/50 transition-colors shrink-0 font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Full Screen
                    </a>
                  </div>

                  <div className="border border-warm rounded-xl overflow-hidden bg-white shadow-inner h-[650px] relative">
                    <iframe
                      src={api.getLocalProblemPreviewUrl(selectedKey)}
                      title={`Problem Preview of ${currentSite?.name || selectedKey}`}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin allow-scripts"
                    />
                  </div>
                </div>
              )}

              {/* Tab 2: Matplotlib Annotated Violation Map */}
              {activeTab === "plot" && (
                <div className="p-6 space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-warm-light dark:bg-stone-800 border border-warm text-xs">
                    <div className="flex items-center gap-2 text-ink-muted">
                      <Info className="w-4 h-4 text-terracotta shrink-0" />
                      <span>
                        Matplotlib visual annotation engine: Red = Critical, Amber = Serious, Blue = Moderate, Gray = Minor violations.
                      </span>
                    </div>
                    {auditResult.screenshot && (
                      <a
                        href={auditResult.screenshot}
                        download={`wcag-map-${selectedKey}.png`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-paper-card dark:bg-stone-900 border border-warm hover:border-terracotta text-ink text-xs font-medium transition-colors shrink-0"
                      >
                        <Download className="w-3.5 h-3.5 text-terracotta" />
                        Download Map Image
                      </a>
                    )}
                  </div>

                  {auditResult.screenshot ? (
                    <div className="space-y-4">
                      <div className="border border-warm rounded-xl overflow-hidden bg-stone-950 flex items-center justify-center p-2">
                        <img
                          src={auditResult.screenshot}
                          alt={`WCAG Violation Map for ${currentSite?.name}`}
                          className="max-w-full max-h-[600px] object-contain rounded shadow-lg"
                        />
                      </div>

                      {/* Rule Legend Table */}
                      <div className="space-y-3 pt-2">
                        <h4 className="text-sm font-semibold text-ink">Detected Violations Plotted on DOM</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {auditResult.violations.map((v) => (
                            <div
                              key={v.id}
                              className="p-3 rounded-lg border border-warm bg-warm-light/30 dark:bg-stone-800/40 text-xs space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={cn("px-2 py-0.5 rounded text-[10px] uppercase font-mono font-bold", getImpactBadge(v.impact))}>
                                  {v.impact}
                                </span>
                                <span className="font-mono text-ink-muted">{v.wcag_criterion}</span>
                              </div>
                              <p className="font-semibold text-ink text-xs">{v.description}</p>
                              <code className="block font-mono text-[11px] text-ink-muted bg-warm-light dark:bg-stone-900 p-1.5 rounded truncate border border-warm/50">
                                {v.selector}
                              </code>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-12 text-center text-ink-muted border border-dashed border-warm rounded-xl">
                      <ImageIcon className="w-10 h-10 mx-auto text-ink-muted/50 mb-2" />
                      <p className="text-sm">No Matplotlib violation overlay map generated for this resource.</p>
                    </div>
                  )}
                </div>
              )}

              {/* Tab 3: Solution Preview (Remediated HTML) */}
              {activeTab === "solution" && (
                <div className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-spruce-light/60 dark:bg-spruce/10 border border-spruce/30 text-xs">
                    <div className="flex items-center gap-2 text-spruce font-medium">
                      <CheckCircle2 className="w-4 h-4 text-spruce shrink-0" />
                      <span>
                        Resolved Website Copy: Rendered with complete original CSS stylesheets &amp; assets preserved from the resolved package, with full WCAG 2.1/2.2 AA repairs applied.
                      </span>
                    </div>
                    <a
                      href={api.getLocalSolutionPreviewUrl(selectedKey)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-spruce text-white hover:bg-spruce/90 transition-colors shrink-0 font-medium"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Full Screen Remediated Page
                    </a>
                  </div>

                  <div className="border border-warm rounded-xl overflow-hidden bg-white shadow-inner h-[650px] relative">
                    <iframe
                      src={api.getLocalSolutionPreviewUrl(selectedKey)}
                      title={`Remediated Solution Preview of ${currentSite?.name || selectedKey}`}
                      className="w-full h-full border-0"
                      sandbox="allow-same-origin allow-scripts"
                    />
                  </div>
                </div>
              )}

              {/* Tab 4: Violation Details List */}
              {activeTab === "violations" && (
                <div className="p-6 space-y-4">
                  {/* Filter Toolbar */}
                  <div className="flex items-center justify-between gap-4 border-b border-warm pb-4">
                    <div className="flex items-center gap-2">
                      <ListFilter className="w-4 h-4 text-ink-muted" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Filter Impact:</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {(["all", "critical", "serious", "moderate", "minor"] as const).map((impact) => (
                        <button
                          key={impact}
                          onClick={() => setFilterImpact(impact)}
                          className={cn(
                            "px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all",
                            filterImpact === impact
                              ? "bg-terracotta text-white font-semibold"
                              : "bg-warm-light dark:bg-stone-800 text-ink-muted hover:text-ink"
                          )}
                        >
                          {impact}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredViolations.length === 0 ? (
                    <div className="p-8 text-center text-ink-muted border border-warm rounded-xl">
                      <p className="text-sm">No violations match the selected impact filter.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredViolations.map((v) => (
                        <div
                          key={v.id}
                          className="p-5 rounded-xl border border-warm bg-paper dark:bg-stone-900 space-y-3 text-left"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-warm/40 pb-3">
                            <div className="flex items-center gap-2">
                              <span className={cn("px-2.5 py-0.5 rounded text-xs uppercase font-mono font-bold", getImpactBadge(v.impact))}>
                                {v.impact}
                              </span>
                              <span className="font-mono text-xs font-semibold text-ink">
                                Rule: {v.rule_id}
                              </span>
                            </div>
                            <span className="text-xs px-2.5 py-0.5 rounded-full bg-spruce-light text-spruce font-mono font-medium">
                              WCAG {v.wcag_criterion}
                            </span>
                          </div>

                          <p className="text-sm font-medium text-ink">{v.description}</p>

                          <div className="space-y-1">
                            <span className="text-[11px] font-semibold text-ink-muted uppercase">Target DOM Selector</span>
                            <pre className="p-2.5 rounded-lg bg-warm-light dark:bg-stone-800 text-xs font-mono text-ink overflow-x-auto border border-warm">
                              {v.selector}
                            </pre>
                          </div>

                          <div className="p-3 rounded-lg bg-spruce-light/40 dark:bg-spruce/10 border border-spruce/20 space-y-1">
                            <span className="text-xs font-semibold text-spruce flex items-center gap-1.5">
                              <Sparkles className="w-3.5 h-3.5" />
                              Recommended Remediation Fix
                            </span>
                            <p className="text-xs text-ink">{v.recommended_fix}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
