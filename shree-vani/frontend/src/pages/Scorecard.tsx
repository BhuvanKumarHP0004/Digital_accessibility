import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Info,
  ChevronDown,
  ChevronUp,
  Wrench,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type Portal } from "../lib/api";

/* ---------- Score breakdown for one portal ---------- */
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

/* ---------- Status badge helper ---------- */
const statusVariant = (status: string) =>
  status === "Compliant"
    ? "success"
    : status === "Partially Accessible"
    ? "serious"
    : "critical";

/* ---------- Scorecard Page ---------- */
export const Scorecard: React.FC = () => {
  const [portals, setPortals] = useState<Portal[]>([]);
  const [filterSector, setFilterSector] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    api.getPortals()
      .then((data) => setPortals(data.portals || []))
      .catch((err) => console.log("Scorecard load error:", err));
  }, []);

  const sectors = ["all", ...Array.from(new Set(portals.map((p) => p.sector)))];
  const statuses = ["all", "Compliant", "Partially Accessible", "Inaccessible"];

  const filteredPortals = portals.filter((p) => {
    const matchesSector = filterSector === "all" || p.sector === filterSector;
    const matchesStatus = filterStatus === "all" || p.status === filterStatus;
    const label = (p.display_name || p.name).toLowerCase();
    const matchesSearch =
      label.includes(searchQuery.toLowerCase()) ||
      p.url.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSector && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-10 py-8 text-left">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
            Civic Transparency Scorecard
          </h1>
          <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
            Public accountability index of state and central digital services.
          </p>
        </div>
        <Badge variant="demo" label="DEMO_DATA" />
      </div>

      {/* Filter and Search Bar */}
      <Card className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="search-input" className="block text-sm font-bold text-ink dark:text-ink-dark mb-1.5">
              Search Portal
            </label>
            <input
              id="search-input"
              type="text"
              placeholder="Filter by name or URL..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark text-base text-ink dark:text-ink-dark focus:border-peepal-500 touch-target"
            />
          </div>

          <div>
            <label htmlFor="sector-filter" className="block text-sm font-bold text-ink dark:text-ink-dark mb-1.5">
              Filter by Sector
            </label>
            <select
              id="sector-filter"
              value={filterSector}
              onChange={(e) => setFilterSector(e.target.value)}
              className="w-full px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark text-base text-ink dark:text-ink-dark focus:border-peepal-500 touch-target"
            >
              {sectors.map((sec) => (
                <option key={sec} value={sec}>
                  {sec === "all" ? "All Sectors" : sec}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status-filter" className="block text-sm font-bold text-ink dark:text-ink-dark mb-1.5">
              Filter by Conformance
            </label>
            <select
              id="status-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark text-base text-ink dark:text-ink-dark focus:border-peepal-500 touch-target"
            >
              {statuses.map((st) => (
                <option key={st} value={st}>
                  {st === "all" ? "All Statuses" : st}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p className="text-xs text-ink-muted italic">
          Source: Computed using score-v1 formula from demo violation data. These are NOT real audit results.
        </p>
      </Card>

      {/* Desktop Table (hidden on mobile) */}
      <Card className="hidden md:block overflow-x-auto p-0 border-2 border-borderfriendly">
        <table className="w-full text-left text-base">
          <caption className="sr-only">
            List of evaluated public portals, their accessibility scores, violation breakdown, and audit links
          </caption>
          <thead className="bg-softfill dark:bg-softfill-dark border-b-2 border-borderfriendly dark:border-borderfriendly-dark text-sm uppercase text-ink-muted">
            <tr>
              <th scope="col" className="px-6 py-4 font-bold">Portal &amp; Sector</th>
              <th scope="col" className="px-6 py-4 font-bold">Score (v1)</th>
              <th scope="col" className="px-6 py-4 font-bold">Status</th>
              <th scope="col" className="px-6 py-4 font-bold">Violations Breakdown</th>
              <th scope="col" className="px-6 py-4 font-bold">Last Audited</th>
              <th scope="col" className="px-6 py-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borderfriendly dark:divide-borderfriendly-dark">
            {filteredPortals.map((portal) => (
              <tr key={portal.id} className="hover:bg-surface-hover transition-colors">
                <th scope="row" className="px-6 py-4 font-normal">
                  <div className="font-bold text-base text-ink dark:text-ink-dark">{portal.display_name || portal.name}</div>
                  <div className="text-sm text-ink-muted">Illustrative sample. Not an audit of any real website.</div>
                  <div className="text-sm text-ink-muted">{portal.sector} • {portal.url}</div>
                </th>
                <td className="px-6 py-4">
                  <span className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
                    {portal.score}
                  </span>
                  <span className="text-sm text-ink-muted">/100</span>
                  <ScoreExplainer portal={portal} />
                </td>
                <td className="px-6 py-4">
                  <Badge
                    variant={statusVariant(portal.status) as any}
                    label={portal.status}
                  />
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  <span className="text-terracotta font-bold">{portal.critical_violations} Critical</span> •{" "}
                  <span className="text-amber-800 dark:text-amber-300 font-bold">{portal.serious_violations} Serious</span> •{" "}
                  <span className="text-blue-800 dark:text-blue-300">{portal.moderate_violations} Moderate</span> •{" "}
                  <span className="text-ink-muted">{portal.minor_violations} Minor</span>
                </td>
                <td className="px-6 py-4 text-sm text-ink-muted">
                  {new Date(portal.last_audited).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {portal.audit_id && (
                      <Link to={`/remediation?audit_id=${portal.audit_id}`}>
                        <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
                          <Wrench className="w-4 h-4 text-terracotta" aria-hidden="true" />
                          <span>Fix</span>
                        </Button>
                      </Link>
                    )}
                    <Link to={`/auditor?url=${encodeURIComponent(portal.url)}`}>
                      <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
                        <Search className="w-4 h-4" aria-hidden="true" />
                        <span>Audit</span>
                      </Button>
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Mobile Cards (shown only on small screens) */}
      <div className="md:hidden space-y-4">
        {filteredPortals.map((portal) => (
          <Card key={portal.id} className="space-y-3">
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 flex-1">
                <h3 className="font-fraunces text-lg font-bold text-ink dark:text-ink-dark">
                  {portal.display_name || portal.name}
                </h3>
                <p className="text-sm text-ink-muted">Illustrative sample. Not an audit of any real website.</p>
              </div>
              <Badge variant="demo" label="DEMO_DATA" />
            </div>

            {/* Sector */}
            <p className="text-sm text-ink-muted">
              <span className="font-semibold text-peepal-600 dark:text-peepal-100">{portal.sector}</span>
            </p>

            {/* Score row */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
                  {portal.score}/100
                </span>
                <Badge
                  variant={statusVariant(portal.status) as any}
                  label={portal.status}
                />
              </div>
            </div>

            {/* Violations breakdown */}
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="font-bold text-terracotta">{portal.critical_violations}</span>{" "}
                <span className="text-ink-muted">Critical</span>
              </div>
              <div>
                <span className="font-bold text-amber-800 dark:text-amber-300">{portal.serious_violations}</span>{" "}
                <span className="text-ink-muted">Serious</span>
              </div>
              <div>
                <span className="font-bold text-blue-800 dark:text-blue-300">{portal.moderate_violations}</span>{" "}
                <span className="text-ink-muted">Moderate</span>
              </div>
              <div>
                <span className="font-bold text-ink-muted">{portal.minor_violations}</span>{" "}
                <span className="text-ink-muted">Minor</span>
              </div>
            </div>

            {/* Score explainer */}
            <ScoreExplainer portal={portal} />

            {/* Last audited + action */}
            <div className="flex items-center justify-between pt-2 border-t border-borderfriendly gap-2 flex-wrap">
              <span className="text-sm text-ink-muted">
                {new Date(portal.last_audited).toLocaleDateString()}
              </span>
              <div className="flex items-center gap-2">
                {portal.audit_id && (
                  <Link to={`/remediation?audit_id=${portal.audit_id}`}>
                    <Button variant="outline" size="sm" className="gap-1.5">
                      <Wrench className="w-4 h-4 text-terracotta" aria-hidden="true" />
                      <span>Fix</span>
                    </Button>
                  </Link>
                )}
                <Link to={`/auditor?url=${encodeURIComponent(portal.url)}`}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Search className="w-4 h-4" aria-hidden="true" />
                    <span>Audit</span>
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Methodology Statement */}
      <div className="p-5 rounded-friendly bg-softfill dark:bg-softfill-dark border border-borderfriendly text-sm leading-relaxed space-y-1.5 text-ink-muted dark:text-ink-light">
        <p className="font-bold text-ink dark:text-ink-dark">Auditing Methodology &amp; Reproducibility Note:</p>
        <p>
          Scores are computed strictly using versioned deterministic formula:{" "}
          <code>Score = max(0, round(100 - (Critical * 12 + Serious * 6 + Moderate * 3 + Minor * 1)))</code>.
          Automated auditing is conducted via headless Playwright browser with injected axe-core 4.10 ruleset.
          Automated scans evaluate approximately 30–40% of WCAG criteria; complementary manual assistive testing (NVDA/Orca/Keyboard) is conducted in Phase F.
        </p>
      </div>

      {/* Live audit prompt */}
      <div className="p-4 rounded-friendly bg-peepal-50 dark:bg-peepal-900/20 border border-peepal-200 dark:border-peepal-700 text-sm text-ink dark:text-ink-dark text-center">
        Scores are calculated from sample violations. <strong><a href="/auditor" className="text-peepal-600 dark:text-peepal-100 underline hover:no-underline">Run a live audit</a></strong> to score a real site.
      </div>

      {/* Source caption */}
      <p className="text-xs text-ink-muted dark:text-ink-light text-center italic">
        All data on this page is computed from demo violation rows using the score-v1 formula. These are NOT real audit results.
      </p>
    </div>
  );
};
