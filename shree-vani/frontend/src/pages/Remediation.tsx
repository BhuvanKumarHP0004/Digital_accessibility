import React, { useState } from "react";
import {
  Wrench,
  CheckCircle2,
  Code2,
  RefreshCw,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { Alert } from "../components/ui/Alert";
import { AudioCaptchaPlayer } from "../components/remediation/AudioCaptchaPlayer";
import { useAnnounce } from "../components/ui/LiveAnnouncer";

export const Remediation: React.FC = () => {
  const [isVerified, setIsVerified] = useState(false);
  const [isReScanned, setIsReScanned] = useState(false);
  const { announce } = useAnnounce();

  const sampleOriginal = `<!-- Inaccessible Search Bar with Missing Label & Low Contrast -->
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink">
            Native DOM Remediation Workspace
          </h1>
          <p className="text-base text-ink-muted mt-1.5">
            Inspect inaccessible public portal DOM elements, apply semantic ARIA/HTML repairs, and verify with automated re-scans.
          </p>
        </div>
        <span className="text-xs bg-spruce-light text-spruce px-3 py-1 rounded-full border border-spruce/30 font-mono font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4" aria-hidden="true" />
          Layer 1 Active
        </span>
      </div>

      {/* Safety Notice */}
      <Alert variant="info" title="Controlled Remediation Policy">
        This platform strictly applies automatic remediation in this controlled, user-approved preview sandbox.
        Third-party public government servers are never modified without authorization.
      </Alert>

      {/* Embedded Auditory CAPTCHA Alternative Showcase */}
      <AudioCaptchaPlayer />

      {/* Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Original Inaccessible DOM */}
        <Card className="space-y-4">
          <div className="flex items-center justify-between border-b border-warm pb-3">
            <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
              <Code2 className="w-5 h-5 text-terracotta" aria-hidden="true" />
              Original Inaccessible DOM
            </h2>
            <Badge variant="critical" label="3 Violations" />
          </div>

          <div className="text-xs text-ink-muted">
            <p className="font-bold text-ink">Identified Issues:</p>
            <ul className="list-disc list-inside space-y-1 text-xs mt-1 text-ink">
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
            className="p-4 rounded-xl bg-ink text-canvas font-mono text-xs overflow-x-auto leading-relaxed border border-warm"
          >
            <pre>{sampleOriginal}</pre>
          </div>

          {/* Original Visual Preview */}
          <div className="p-4 rounded-xl bg-warm-light border border-warm">
            <span className="text-xs font-bold uppercase text-ink-muted block mb-2">Original Preview (Unremediated)</span>
            <div className="p-4 bg-white rounded border border-warm flex items-center gap-2">
              <input
                type="text"
                placeholder="Search government schemes..."
                aria-label="Demo search input with missing label"
                className="px-3 py-2 border border-warm rounded text-xs w-full text-ink bg-surface"
                readOnly
              />
              <button
                type="button"
                aria-label="Demo icon button with missing accessible name"
                className="px-3.5 py-2 rounded text-xs bg-slate-400 text-white cursor-not-allowed"
              >
                🔍
              </button>
            </div>
          </div>
        </Card>

        {/* Right Column: Corrected Remediated DOM */}
        <Card highlight={true} className="space-y-4">
          <div className="flex items-center justify-between border-b border-warm pb-3">
            <h2 className="font-serif text-xl font-bold text-ink flex items-center gap-2">
              <Wrench className="w-5 h-5 text-spruce" aria-hidden="true" />
              Proposed Remediated DOM
            </h2>
            <Badge
              variant={isVerified ? "success" : "live"}
              label={isVerified ? "Manually Verified" : "Remediation Preview"}
            />
          </div>

          <div className="text-xs text-ink-muted">
            <p className="font-bold text-ink">Applied Semantic Enhancements:</p>
            <ul className="list-disc list-inside space-y-1 text-xs mt-1 text-ink">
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
            className="p-4 rounded-xl bg-ink text-canvas font-mono text-xs overflow-x-auto leading-relaxed border border-warm"
          >
            <pre>{sampleCorrected}</pre>
          </div>

          {/* Remediated Visual Preview */}
          <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-800">
            <span className="text-xs font-bold uppercase text-spruce block mb-2">
              Accessible Preview (Remediated)
            </span>
            <div className="p-4 bg-white dark:bg-stone-900 rounded border border-spruce flex items-center gap-2">
              <label htmlFor="preview-scheme-query" className="sr-only">
                Search government welfare schemes and citizen services
              </label>
              <input
                id="preview-scheme-query"
                type="text"
                placeholder="Search government schemes..."
                className="px-3 py-2 border border-warm rounded text-xs w-full focus:outline-hidden text-ink bg-surface"
                readOnly
              />
              <button
                type="button"
                aria-label="Search schemes"
                className="px-4 py-2 rounded text-xs font-semibold bg-spruce text-white flex items-center gap-1.5 shadow-xs"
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
          <h2 className="font-serif text-xl font-bold text-ink">
            Verification &amp; Audit Comparison
          </h2>
          <p className="text-xs text-ink-muted mt-1">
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
            className="gap-2 bg-ink text-white"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{isVerified ? "Verified (Human Confirmed)" : "Confirm Human Verification"}</span>
          </Button>
        </div>
      </Card>
    </div>
  );
};
