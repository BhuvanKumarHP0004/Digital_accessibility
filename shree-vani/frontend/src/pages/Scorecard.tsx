import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type Portal } from "../lib/api";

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
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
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
      </Card>

      {/* Accessible Scorecards Table (WCAG 1.3.1) */}
      <Card className="overflow-x-auto p-0 border-2 border-borderfriendly">
        <table className="w-full text-left text-base">
          <caption className="sr-only">
            List of evaluated public portals, their accessibility scores, violation breakdown, and audit links
          </caption>
          <thead className="bg-softfill dark:bg-softfill-dark border-b-2 border-borderfriendly dark:border-borderfriendly-dark text-sm uppercase text-ink-muted">
            <tr>
              <th scope="col" className="px-6 py-4 font-bold">Portal & Sector</th>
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
                  <div className="font-bold text-base text-ink dark:text-ink-dark">{portal.name}</div>
                  <div className="text-sm text-ink-muted">{portal.sector} • {portal.url}</div>
                </th>
                <td className="px-6 py-4">
                  <span className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
                    {portal.score}
                  </span>
                  <span className="text-sm text-ink-muted">/100</span>
                </td>
                <td className="px-6 py-4">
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
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  <span className="text-terracotta font-bold">{portal.critical_violations} Critical</span> •{" "}
                  <span className="text-amber-800 dark:text-amber-300 font-bold">{portal.serious_violations} Serious</span> •{" "}
                  <span className="text-blue-800 dark:text-blue-300">{portal.moderate_violations} Moderate</span>
                </td>
                <td className="px-6 py-4 text-sm text-ink-muted">
                  {new Date(portal.last_audited).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 text-right">
                  <Link to={`/auditor?url=${encodeURIComponent(portal.url)}`}>
                    <Button variant="outline" size="sm" className="gap-1.5 whitespace-nowrap">
                      <Search className="w-4 h-4" aria-hidden="true" />
                      <span>Audit</span>
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {/* Methodology Statement */}
      <div className="p-5 rounded-friendly bg-softfill dark:bg-softfill-dark border border-borderfriendly text-sm leading-relaxed space-y-1.5 text-ink-muted dark:text-ink-light">
        <p className="font-bold text-ink dark:text-ink-dark">Auditing Methodology & Reproducibility Note:</p>
        <p>
          Scores are computed strictly using versioned deterministic formula:{" "}
          <code>Score = max(0, round(100 - (Critical * 12 + Serious * 6 + Moderate * 3 + Minor * 1)))</code>.
          Automated auditing is conducted via headless Playwright browser with injected axe-core 4.10 ruleset.
          Automated scans evaluate approximately 30–40% of WCAG criteria; complementary manual assistive testing (NVDA/Orca/Keyboard) is conducted in Phase F.
        </p>
      </div>
    </div>
  );
};
