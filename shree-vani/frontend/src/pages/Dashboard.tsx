import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  AlertCircle,
  ArrowRight,
  RefreshCw,
  Building2,
  Users,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type Portal } from "../lib/api";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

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

      {/* 6 Key Summary Cards (At most 6, one plain sentence, tagged) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Card 1: Portals Evaluated */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Portals Audited</h2>
            <Badge variant="demo" label="DEMO_DATA" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
              {summary?.total_portals || 10}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Ten representative state e-governance, welfare, and transport services.
          </p>
        </Card>

        {/* Card 2: Average Score */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Average Score</h2>
            <span className="text-sm font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
              score-v1
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-fraunces text-4xl font-bold text-amber-700 dark:text-amber-400">
              {summary?.average_score || 54.4}
            </span>
            <span className="text-sm text-ink-muted">/ 100</span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            State portals fall under Partially Accessible with major keyboard and label barriers.
          </p>
        </Card>

        {/* Card 3: Total Violations */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">Total Violations</h2>
            <span className="text-sm font-semibold px-2 py-0.5 rounded bg-softfill text-ink">
              axe-core
            </span>
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
              {summary?.total_violations || 160}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Cumulative WCAG 2.1/2.2 AA non-conformance instances across audited portals.
          </p>
        </Card>

        {/* Card 4: Critical Violations */}
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-terracotta">Critical Violations</h2>
            <Badge variant="critical" label="Critical" />
          </div>
          <div className="mt-3">
            <span className="font-fraunces text-4xl font-bold text-terracotta">
              {summary?.total_critical || 16}
            </span>
          </div>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-2">
            Barriers that completely prevent citizens from submitting applications or completing tasks.
          </p>
        </Card>

        {/* Card 5: Field Survey Sites */}
        <Card>
          <div className="flex items-center justify-between">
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
        </Card>

        {/* Card 6: Autonomy Gap */}
        <Card>
          <div className="flex items-center justify-between">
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
        </Card>
      </div>

      {/* Evaluated Portals List */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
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
              className="p-5 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark hover:border-peepal-500 transition-colors shadow-warm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
                    {portal.name}
                  </h3>
                  <Badge variant="demo" label="DEMO_DATA" />
                </div>
                <p className="text-sm text-ink-muted dark:text-ink-light flex items-center gap-2">
                  <span className="font-semibold text-peepal-600 dark:text-peepal-100">{portal.sector}</span>
                  <span>•</span>
                  <span>{portal.url}</span>
                </p>
                <p className="text-base text-ink dark:text-ink-dark">
                  {portal.description}
                </p>
              </div>

              <div className="flex items-center gap-6 shrink-0">
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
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
                    {portal.critical_violations} Critical • {portal.serious_violations} Serious • {portal.moderate_violations} Moderate
                  </span>
                </div>

                <Link to={`/auditor?url=${encodeURIComponent(portal.url)}`}>
                  <Button variant="secondary" size="sm" className="gap-2 whitespace-nowrap">
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Audit Now</span>
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
