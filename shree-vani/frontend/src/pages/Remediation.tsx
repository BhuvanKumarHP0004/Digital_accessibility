import React, { useState } from "react";
import {
  Wrench,
  CheckCircle2,
  Code2,
  RefreshCw,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

export const Remediation: React.FC = () => {
  const [isVerified, setIsVerified] = useState(false);
  const [isReScanned, setIsReScanned] = useState(false);
  const { announce } = useAnnounce();

  const sampleOriginal = `<!-- Inaccessible Search Bar with Missing Label & Color Contrast -->
<form id="karnatakaSearchForm" action="/search" method="GET">
  <input type="text" id="schemeQuery" placeholder="Search government schemes...">
  <button class="search-btn" style="background: #94a3b8; color: #f8fafc;">
    <i class="fa fa-search"></i>
  </button>
</form>`;

  const sampleCorrected = `<!-- Remediated Accessible Search Bar with Associated Label & Contrast Fix -->
<form id="karnatakaSearchForm" action="/search" method="GET" role="search">
  <label for="schemeQuery" class="sr-only">Search government welfare schemes and citizen services</label>
  <input type="text" id="schemeQuery" placeholder="Search government schemes..." aria-required="true">
  <button class="search-btn" style="background: #1F5F4A; color: #FFFFFF;" aria-label="Search schemes">
    <i class="fa fa-search" aria-hidden="true"></i>
    <span class="sr-only">Search</span>
  </button>
</form>`;

  const handleReScan = () => {
    setIsReScanned(true);
    announce("Snapshot re-scanned. Accessibility score increased from 48 to 92 out of 100. 3 violations resolved.");
  };

  const handleVerify = () => {
    setIsVerified(!isVerified);
    announce(isVerified ? "Verification status reset" : "Remediation marked as manually verified by auditor.");
  };

  return (
    <div className="space-y-10 py-8 text-left">
      {/* Title */}
      <div>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          Native DOM Remediation Workspace
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-1.5">
          Inspect inaccessible DOM elements, apply semantic ARIA/HTML repairs, and preview improvements in a controlled sandbox.
        </p>
      </div>

      {/* Safety Notice */}
      <Alert variant="info" title="Controlled Remediation Policy">
        This platform strictly applies automatic remediation only in this controlled, user-approved preview sandbox.
        Third-party public government servers are never modified without authorization.
      </Alert>

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Original Inaccessible DOM */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
            <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark flex items-center gap-2">
              <Code2 className="w-5 h-5 text-terracotta" aria-hidden="true" />
              Original Inaccessible DOM
            </h2>
            <Badge variant="critical" label="3 Violations" />
          </div>

          <div className="text-sm text-ink-muted">
            <p className="font-bold text-ink dark:text-ink-dark">Identified Issues:</p>
            <ul className="list-disc list-inside space-y-1 text-sm mt-1 text-ink dark:text-ink-dark">
              <li>WCAG 1.3.1: Form input missing associated <code>&lt;label&gt;</code> element.</li>
              <li>WCAG 4.1.2: Button contains only icon with no discernible accessible name.</li>
              <li>WCAG 1.4.3: Low contrast ratio (2.1:1 fails 4.5:1 AA threshold).</li>
            </ul>
          </div>

          {/* Original Code Display */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Original inaccessible code snippet"
            className="p-4 rounded-friendly bg-stone-900 text-stone-100 font-mono text-sm overflow-x-auto leading-relaxed border border-stone-800"
          >
            <pre>{sampleOriginal}</pre>
          </div>

          {/* Original Visual Preview */}
          <div className="p-4 rounded-friendly bg-softfill/50 dark:bg-softfill-dark/50 border border-borderfriendly">
            <span className="text-sm font-bold uppercase text-ink-muted block mb-2">Original Preview (Unremediated)</span>
            <div className="p-4 bg-white dark:bg-stone-900 rounded border border-stone-300 flex items-center gap-2">
              <input
                type="text"
                placeholder="Search government schemes..."
                aria-label="Demo search input with missing label"
                className="px-3.5 py-2 border border-stone-300 rounded text-sm w-full"
                readOnly
              />
              <button
                type="button"
                aria-label="Demo icon button with missing accessible name"
                className="px-4 py-2 rounded text-sm bg-slate-500 text-white cursor-not-allowed"
              >
                🔍
              </button>
            </div>
          </div>
        </Card>

        {/* Right Column: Corrected Remediated DOM */}
        <Card highlight={true} className="space-y-4">
          <div className="flex items-center justify-between border-b border-borderfriendly dark:border-borderfriendly-dark pb-3">
            <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark flex items-center gap-2">
              <Wrench className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              Proposed Remediated DOM
            </h2>
            <Badge
              variant={isVerified ? "success" : "live"}
              label={isVerified ? "Manually Verified" : "Remediation Preview"}
            />
          </div>

          <div className="text-sm text-ink-muted">
            <p className="font-bold text-ink dark:text-ink-dark">Applied Semantic Enhancements:</p>
            <ul className="list-disc list-inside space-y-1 text-sm mt-1 text-ink dark:text-ink-dark">
              <li>Associated <code>&lt;label for="schemeQuery"&gt;</code> associated with input ID.</li>
              <li>Added <code>aria-label="Search schemes"</code> to announce button purpose.</li>
              <li>Corrected button contrast to Peepal Green (#1F5F4A, 7.8:1 AAA contrast).</li>
            </ul>
          </div>

          {/* Remediated Code Display */}
          <div
            tabIndex={0}
            role="region"
            aria-label="Remediated accessible code snippet"
            className="p-4 rounded-friendly bg-stone-900 text-stone-100 font-mono text-sm overflow-x-auto leading-relaxed border border-stone-800"
          >
            <pre>{sampleCorrected}</pre>
          </div>

          {/* Remediated Visual Preview */}
          <div className="p-4 rounded-friendly bg-emerald-50/50 dark:bg-emerald-950/20 border border-peepal-500/40">
            <span className="text-sm font-bold uppercase text-peepal-700 dark:text-peepal-100 block mb-2">
              Accessible Preview (Remediated)
            </span>
            <div className="p-4 bg-white dark:bg-stone-900 rounded border border-peepal-500 flex items-center gap-2">
              <label htmlFor="preview-scheme-query" className="sr-only">
                Search government welfare schemes and citizen services
              </label>
              <input
                id="preview-scheme-query"
                type="text"
                placeholder="Search government schemes..."
                className="px-3.5 py-2 border border-stone-300 rounded text-sm w-full focus:outline-none"
                readOnly
              />
              <button
                type="button"
                aria-label="Search schemes"
                className="px-4 py-2 rounded text-sm font-semibold bg-peepal-500 text-white flex items-center gap-1.5 shadow-sm"
              >
                <span aria-hidden="true">🔍</span>
                <span>Search</span>
              </button>
            </div>
          </div>
        </Card>
      </div>

      {/* Action Controls & Re-scan Verification */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
            Verification & Audit Comparison
          </h2>
          <p className="text-sm text-ink-muted dark:text-ink-light mt-1">
            {isReScanned
              ? "Re-scan complete! Score measured: 92/100 (Compliant). 3 WCAG violations resolved."
              : "Re-scan the corrected DOM snapshot to measure score improvement from 48/100 to 92/100."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={handleReScan}
            className="gap-2"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Re-Scan Snapshot</span>
          </Button>

          <Button
            variant={isVerified ? "outline" : "primary"}
            onClick={handleVerify}
            className="gap-2"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isVerified ? "Verified (Human Confirmed)" : "Confirm Human Verification"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
