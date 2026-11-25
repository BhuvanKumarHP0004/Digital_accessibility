import React, { useState, useEffect } from "react";
import {
  Download,
  FileSpreadsheet,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type Portal } from "../lib/api";

export const Reports: React.FC = () => {
  const [portals, setPortals] = useState<Portal[]>([]);
  const [selectedId, setSelectedId] = useState<string>("portal-01");

  useEffect(() => {
    api.getPortals()
      .then((data) => setPortals(data.portals || []))
      .catch((err) => console.log("Reports load error:", err));
  }, []);

  const selectedPortal = portals.find((p) => p.id === selectedId) || portals[0];

  return (
    <div className="space-y-10 py-8 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
            Accessibility Audit Reports
          </h1>
          <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
            Download comprehensive WCAG 2.1/2.2 AA audit certificates and CSV issue logs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={`http://localhost:8000/api/reports/${selectedId}?format=csv`}
            download
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="secondary" size="md" className="gap-2">
              <FileSpreadsheet className="w-4 h-4 text-peepal-500" aria-hidden="true" />
              <span>Download CSV</span>
            </Button>
          </a>

          <a
            href={`http://localhost:8000/api/reports/${selectedId}?format=json`}
            download
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="outline" size="md" className="gap-2">
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download JSON</span>
            </Button>
          </a>
        </div>
      </div>

      {/* Select Portal */}
      <Card className="space-y-3">
        <label htmlFor="portal-select" className="block text-sm font-bold text-ink dark:text-ink-dark">
          Select Evaluated Portal Report
        </label>
        <select
          id="portal-select"
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          className="w-full px-4 py-3 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark text-base text-ink dark:text-ink-dark focus:border-peepal-500 touch-target"
        >
          {portals.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.score}/100 – {p.status})
            </option>
          ))}
        </select>
      </Card>

      {/* Report Document Card */}
      {selectedPortal && (
        <Card className="space-y-8 p-8 border-2 border-borderfriendly shadow-warm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-borderfriendly pb-6">
            <div>
              <span className="text-sm font-bold text-peepal-600 dark:text-peepal-100 uppercase tracking-wider block">
                Official Audit Report • Digital Accessibility Evaluation System
              </span>
              <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark mt-1">
                {selectedPortal.name}
              </h2>
              <p className="text-sm text-ink-muted mt-1">
                URL: {selectedPortal.url} • Sector: {selectedPortal.sector}
              </p>
            </div>

            <div className="text-right">
              <div className="font-fraunces text-4xl font-bold text-ink dark:text-ink-dark">
                {selectedPortal.score}/100
              </div>
              <Badge
                variant={
                  selectedPortal.status === "Compliant"
                    ? "success"
                    : selectedPortal.status === "Partially Accessible"
                    ? "serious"
                    : "critical"
                }
                label={selectedPortal.status}
              />
            </div>
          </div>

          {/* POUR Framework Breakdown */}
          <section className="space-y-4">
            <h3 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              WCAG Principles Evaluation (POUR)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly">
                <h4 className="text-sm font-bold uppercase text-ink-muted">1. Perceivable</h4>
                <p className="text-base font-semibold mt-1">Contrast & Alt Text</p>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Evaluates missing alt attributes, audio alternatives, and 4.5:1 text contrast ratios.
                </p>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly">
                <h4 className="text-sm font-bold uppercase text-ink-muted">2. Operable</h4>
                <p className="text-base font-semibold mt-1">Keyboard Navigation</p>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Evaluates focus indicators, skip navigation links, and keyboard-trap elimination.
                </p>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly">
                <h4 className="text-sm font-bold uppercase text-ink-muted">3. Understandable</h4>
                <p className="text-base font-semibold mt-1">Labels & Errors</p>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Evaluates associated form labels, readable Kannada/English text, and error suggestions.
                </p>
              </div>

              <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly">
                <h4 className="text-sm font-bold uppercase text-ink-muted">4. Robust</h4>
                <p className="text-base font-semibold mt-1">Assistive Tech API</p>
                <p className="text-sm text-ink-muted mt-1 leading-relaxed">
                  Evaluates ARIA roles, accessible names, and valid DOM markup compatibility.
                </p>
              </div>
            </div>
          </section>

          {/* Testing Limitations Statement */}
          <div className="p-4 rounded-friendly bg-softfill dark:bg-softfill-dark border border-borderfriendly text-sm text-ink-muted space-y-1.5 leading-relaxed">
            <p className="font-bold text-ink dark:text-ink-dark">Evaluation Limitations Statement:</p>
            <p>
              Automated testing via axe-core evaluates syntactic non-conformance (approx. 30–40% of WCAG criteria).
              Complete compliance verification mandates manual testing with blind, deaf, and low-vision user groups
              using NVDA, Orca, and VoiceOver screen readers.
            </p>
          </div>
        </Card>
      )}
    </div>
  );
};
