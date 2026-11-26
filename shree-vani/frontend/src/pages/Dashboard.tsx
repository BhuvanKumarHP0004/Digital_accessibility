import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  ArrowRight,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Info,
  Wrench,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type Portal } from "../lib/api";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

/* ---------- Score breakdown collapsible ---------- */
const ScoreExplainer: React.FC<{ portal: Portal }> = ({ portal }) => {
  const [open, setOpen] = useState(false);
  const bd = portal.score_breakdown;
  if (!bd) return null;
  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-peepal-600 dark:text-peepal-100 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-peepal-500 rounded touch-target"
        aria-expanded={open}
      >
        <Info className="w-4 h-4" aria-hidden="true" />
        How is this calculated?
        {open ? (
          <ChevronUp className="w-4 h-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4" aria-hidden="true" />
        )}
      </button>
      {open && (
        <div
          className="mt-2 p-3 rounded-lg bg-softfill dark:bg-softfill-dark text-sm text-ink dark:text-ink-dark space-y-1 border border-borderfriendly"
          role="region"
          aria-label="Score calculation breakdown"
        >
          <p className="font-mono text-xs text-ink-muted dark:text-ink-light">
            {bd.formula}
          </p>
          <ul className="space-y-0.5 text-sm">
            <li>
              <span className="font-bold text-terracotta">{bd.critical_count} Critical</span> × 12 ={" "}
              <span className="font-bold">{bd.critical_deduction}</span>
            </li>
            <li>
              <span className="font-bold text-amber-800 dark:text-amber-300">{bd.serious_count} Serious</span> × 6 ={" "}
              <span className="font-bold">{bd.serious_deduction}</span>
            </li>
            <li>
              <span className="font-bold text-blue-800 dark:text-blue-300">{bd.moderate_count} Moderate</span> × 3 ={" "}
              <span className="font-bold">{bd.moderate_deduction}</span>
            </li>
            <li>
              <span className="font-bold text-ink-muted">{bd.minor_count} Minor</span> × 1 ={" "}
              <span className="font-bold">{bd.minor_deduction}</span>
            </li>
          </ul>
          <p className="pt-1 border-t border-borderfriendly font-bold">
            100 − {bd.total_deduction} = {bd.raw_score}/100
          </p>
        </div>
      )}
    </div>
  );
};

/* ---------- Dashboard Page ---------- */
export const Dashboard: React.FC = () => {
  const [portals, setPortals] = useState<Portal[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { announce } = useAnnounce();

  const loadData = () => {
    setLoading(true);
    api.getPortals()
      .then((data) => {
        setPortals(data.portals || []);
        setSummary(data.summary || {});
        announce("Dashboard data updated.");
      })
      .catch((err) => console.log("Dashboard load fallback:", err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-10 py-8 text-left">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
            Accessibility Dashboard
          </h1>
          <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
            Overview of evaluated public Karnataka portals and compliance distributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="demo" label="DEMO_DATA" />
          <Button variant="secondary" size="sm" onClick={loadData} className="gap-2">
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* 6 Key Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Portals Evaluated */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Portals Audited</h2>
            <Badge variant="demo" label="DEMO_DATA" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
              {summary?.total_portals || 0}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Ten representative state e-governance, welfare, and transport services.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: Demo violation data seeded for academic prototype.
          </p>
        </Card>

        {/* Card 2: Average Score */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Average Score</h2>
            <span className="text-sm font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
              score-v1
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-fraunces text-4xl font-bold text-amber-700 dark:text-amber-400">
              {summary?.average_score || 0}
            </span>
            <span className="text-sm text-ink-muted">/ 100</span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Computed from violation rows using score-v1 formula. No typed-in values.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: Computed from {summary?.total_violations || 0} demo violation rows.
          </p>
        </Card>

        {/* Card 3: Total Violations */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Total Violations</h2>
            <Badge variant="demo" label="DEMO_DATA" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
              {summary?.total_violations || 0}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Cumulative WCAG 2.1/2.2 AA non-conformance instances across audited portals.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: Counted from individual violation rows in demo seed data.
          </p>
        </Card>

        {/* Card 4: Critical Violations */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-terracotta">Critical Violations</h2>
            <Badge variant="critical" label="Critical" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-terracotta">
              {summary?.total_critical || 0}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Barriers that completely prevent citizens from submitting applications or completing tasks.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: Demo violation data (impact = "critical").
          </p>
        </Card>

        {/* Card 5: Field Survey Sites */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Field Survey Sites</h2>
            <Badge variant="field" label="Hassan" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-peepal-500">
              4
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Civic locations surveyed on 18 Nov 2026: Karnataka One, KSRTC, Welfare, and School for Deaf.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: GPS-tagged field observations by project team.
          </p>
        </Card>

        {/* Card 6: Autonomy Gap */}
        <Card>
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Autonomy Baseline</h2>
            <span className="text-sm font-semibold px-2.5 py-0.5 rounded bg-terracotta-light text-terracotta">
              0% Deaf Autonomy
            </span>
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-terracotta">
              0%
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Reported baseline: deaf citizens cannot complete phone-OTP or voice-mandated portals independently.
          </p>
          <p className="text-xs text-ink-muted dark:text-ink-light mt-1 italic">
            Source: Field observations at Jeevana Jyoti School for the Deaf, Hassan.
          </p>
        </Card>
      </div>

      {/* Evaluated Portals List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
            Evaluated Public Portals
          </h2>
          <Link to="/scorecard" className="text-sm font-semibold text-peepal-600 dark:text-peepal-100 hover:underline inline-flex items-center gap-1.5 touch-target">
            View full transparency scorecard <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-4">
          {portals.map((portal) => (
            <div
              key={portal.id}
              className="p-5 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark hover:border-peepal-500 transition-colors shadow-warm"
            >
              {/* Desktop layout: flex row; Mobile: stacked */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                {/* Left: info */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-fraunces text-lg sm:text-xl font-bold text-ink dark:text-ink-dark">
                      {portal.display_name || portal.name}
                    </h3>
                    <Badge variant="demo" label="DEMO_DATA" />
                  </div>
                  <p className="text-sm text-ink-muted dark:text-ink-light">
                    Illustrative sample. Not an audit of any real website.
                  </p>
                  <p className="text-sm text-ink-muted dark:text-ink-light flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-semibold text-peepal-600 dark:text-peepal-100">{portal.sector}</span>
                    <span>•</span>
                    <span className="break-all">{portal.url}</span>
                  </p>
                  <p className="text-base text-ink dark:text-ink-dark">
                    {portal.description}
                  </p>
                </div>

                {/* Right: score + actions */}
                <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end gap-3 shrink-0">
                  <div className="text-left sm:text-right md:text-right">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
                        {portal.score}/100
                      </span>
                      <Badge
                        variant={
                          portal.status === "Compliant"
                            ? "success"
                            : portal.status === "Partially Accessible"
                            ? "serious"
                            : "critical"
                        }
                        label={portal.status}
                      />
                    </div>
                    <span className="text-sm text-ink-muted block mt-1">
                      {portal.critical_violations} Critical • {portal.serious_violations} Serious • {portal.moderate_violations} Moderate • {portal.minor_violations} Minor
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {portal.audit_id && (
                      <Link to={`/remediation?audit_id=${portal.audit_id}`}>
                        <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
                          <Wrench className="w-4 h-4 text-terracotta" aria-hidden="true" />
                          <span>Remediation</span>
                        </Button>
                      </Link>
                    )}
                    <Link to={`/auditor?url=${encodeURIComponent(portal.url)}`}>
                      <Button variant="secondary" size="sm" className="gap-2 whitespace-nowrap">
                        <Search className="w-4 h-4" aria-hidden="true" />
                        <span>Audit Now</span>
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Score explainer */}
              <ScoreExplainer portal={portal} />
            </div>
          ))}
        </div>
      </section>

      {/* Live audit prompt */}
      <div className="p-4 rounded-friendly bg-peepal-50 dark:bg-peepal-900/20 border border-peepal-200 dark:border-peepal-700 text-sm text-ink dark:text-ink-dark text-center">
        Scores are calculated from sample violations. <strong><a href="/auditor" className="text-peepal-600 dark:text-peepal-100 underline hover:no-underline">Run a live audit</a></strong> to score a real site.
      </div>

      {/* Source caption */}
      <p className="text-xs text-ink-muted dark:text-ink-light text-center italic">
        All numbers on this page are computed from demo violation data using the score-v1 formula. These are NOT real audit results.
      </p>
    </div>
  );
};
