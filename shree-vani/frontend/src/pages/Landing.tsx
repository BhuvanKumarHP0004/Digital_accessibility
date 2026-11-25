import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Bot,
  ArrowRight,
  Sparkles,
  MapPin,
  Users,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { api, type FieldObservation, type LegalReference, type Persona } from "../lib/api";

export const Landing: React.FC = () => {
  const [observations, setObservations] = useState<FieldObservation[]>([]);
  const [legalRefs, setLegalRefs] = useState<LegalReference[]>([]);
  const [personas, setPersonas] = useState<Persona[]>([]);

  useEffect(() => {
    api.getObservations()
      .then((data) => {
        setObservations(data.observations || []);
        setLegalRefs(data.legal_references || []);
        setPersonas(data.illustrative_personas || []);
      })
      .catch((err) => console.log("Observations loading in offline mode:", err));
  }, []);

  return (
    <div className="space-y-16 py-8">
      {/* Hero Section */}
      <section className="text-left space-y-6 max-w-4xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-softfill dark:bg-softfill-dark border border-borderfriendly dark:border-borderfriendly-dark text-xs sm:text-sm font-semibold text-peepal-700 dark:text-peepal-100">
          <Sparkles className="w-4 h-4 text-peepal-500" aria-hidden="true" />
          <span>Academic Community Project 1BCP308 • VTU / Navkis College of Engineering</span>
        </div>

        <h1 className="font-fraunces text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink dark:text-ink-dark leading-[1.15]">
          Digital Accessibility and Evaluation of <span className="text-peepal-500 underline decoration-peepal-500/40 underline-offset-8">Public Websites</span>
        </h1>

        <p className="text-xl sm:text-2xl text-ink-muted dark:text-ink-light leading-relaxed font-normal">
          A unified system to evaluate public government websites against WCAG 2.2 AA and GIGW 3.0 standards,
          provide automated native DOM remediation, and empower citizens through on-device multimodal AI
          supporting Indian Sign Language, voice, and text.
        </p>

        {/* Primary and Secondary Action Buttons */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link to="/auditor">
            <Button size="lg" className="gap-2.5">
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>Start an audit</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </Link>

          <Link to="/assistant">
            <Button variant="secondary" size="lg" className="gap-2.5">
              <Bot className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              <span>Talk to the assistant</span>
            </Button>
          </Link>
        </div>
      </section>

      {/* Two-Layer Architecture Explanation */}
      <section className="space-y-6 text-left">
        <div className="space-y-1.5">
          <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
            Two-Layer Integrated Architecture
          </h2>
          <p className="text-base text-ink-muted dark:text-ink-light">
            Engineered to address both code-level barriers on web portals and interactive communication barriers for citizens.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Layer 1 */}
          <Card highlight={true} className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-peepal-500 dark:text-peepal-100 bg-peepal-50 dark:bg-peepal-900/40 px-2.5 py-1 rounded-full border border-peepal-500/30">
                Layer 1
              </span>
              <Badge variant="live" label="Headless Scanner" />
            </div>
            <h3 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              Native DOM Audit & Remediation
            </h3>
            <p className="text-base text-ink-muted dark:text-ink-light leading-relaxed">
              FastAPI backend executes headless browser scanning (Playwright + injected axe-core), bypassing CORS and X-Frame-Options
              safely. It extracts DOM snapshots, maps issues to WCAG 2.1/2.2 and GIGW criteria, calculates versioned
              deterministic scores, and renders sanitised before-and-after DOM remediation previews.
            </p>
            <div className="pt-2">
              <Link to="/auditor" className="text-peepal-600 dark:text-peepal-100 font-semibold inline-flex items-center gap-1.5 hover:underline">
                Explore Website Auditor <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Card>

          {/* Layer 2 */}
          <Card highlight={false} className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded-full border border-amber-600/30">
                Layer 2
              </span>
              <Badge variant="field" label="Multimodal AI" />
            </div>
            <h3 className="font-fraunces text-2xl font-bold text-ink dark:text-ink-dark">
              On-Device Multimodal AI Helpdesk
            </h3>
            <p className="text-base text-ink-muted dark:text-ink-light leading-relaxed">
              Provides equal civic interaction through Indian Sign Language (WebRTC + MediaPipe 3D landmark extraction),
              voice (Web Speech STT & regional Edge-TTS audio), and text. Features an active PII redaction filter
              preventing Aadhaar or OTP leaks, and a synchronized 3D signing avatar.
            </p>
            <div className="pt-2">
              <Link to="/assistant" className="text-peepal-600 dark:text-peepal-100 font-semibold inline-flex items-center gap-1.5 hover:underline">
                Open Multimodal Assistant <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Card>
        </div>
      </section>

      {/* Illustrative Field Personas */}
      <section className="space-y-6 text-left">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-peepal-500" aria-hidden="true" />
            <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
              Citizen Field Personas
            </h2>
          </div>
          <p className="text-base text-ink-muted dark:text-ink-light">
            Illustrative field personas representing real citizens encountering systemic digital barriers in public services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {personas.map((persona) => (
            <Card key={persona.name} className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
                  {persona.name}, {persona.age} yrs
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-softfill dark:bg-softfill-dark border border-borderfriendly dark:border-borderfriendly-dark">
                  {persona.disability}
                </span>
              </div>
              <p className="text-sm text-ink-muted dark:text-ink-light">
                <strong>Location:</strong> {persona.location} | <strong>Language:</strong> {persona.native_language}
              </p>
              <div className="p-3.5 rounded-friendly bg-softfill/60 dark:bg-softfill-dark/60 text-sm space-y-1.5 border border-borderfriendly/70">
                <p><strong>Civic Goal:</strong> {persona.civic_goal}</p>
                <p className="text-terracotta dark:text-red-400"><strong>Primary Barrier:</strong> {persona.primary_barrier}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Field Survey Observations (Hassan - 18 Nov 2026) */}
      <section className="space-y-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark flex items-center gap-2">
              <MapPin className="w-6 h-6 text-terracotta" aria-hidden="true" />
              Hassan Field Survey Evidence
            </h2>
            <p className="text-base text-ink-muted dark:text-ink-light">
              Recorded on 18 November 2026 across 4 public civic institutions in Hassan.
            </p>
          </div>
          <Badge variant="field" label="FIELD_OBSERVATION" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {observations.map((obs) => (
            <Card key={obs.id} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-fraunces text-lg font-bold text-ink dark:text-ink-dark">
                  {obs.location_name}
                </h3>
                <span className="text-xs font-semibold text-ink-muted whitespace-nowrap">
                  {obs.visit_time.substring(0, 5)}
                </span>
              </div>
              <p className="text-xs text-ink-muted dark:text-ink-light">
                {obs.address} • GPS: {obs.gps_latitude.toFixed(4)}°N, {obs.gps_longitude.toFixed(4)}°E
              </p>
              <p className="text-sm leading-relaxed text-ink dark:text-ink-dark">
                {obs.observation}
              </p>
              <div className="pt-2 border-t border-borderfriendly dark:border-borderfriendly-dark">
                <span className="text-xs font-bold text-peepal-600 dark:text-peepal-100 uppercase block mb-1">
                  Evaluation Focus
                </span>
                <ul className="text-xs space-y-1 text-ink-muted dark:text-ink-light list-disc list-inside">
                  {obs.evaluation_focus.slice(0, 3).map((focus, idx) => (
                    <li key={idx}>{focus}</li>
                  ))}
                </ul>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Legal & Policy Framework */}
      <section className="space-y-6 text-left">
        <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
          Legal & Policy Mandates
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {legalRefs.map((ref, idx) => (
            <div
              key={idx}
              className="p-4 rounded-friendly bg-surface dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark shadow-warm space-y-2 text-left"
            >
              <h4 className="font-bold text-base text-peepal-600 dark:text-peepal-100">
                {ref.title}
              </h4>
              <p className="text-xs font-semibold text-ink-muted dark:text-ink-light">
                {ref.authority}
              </p>
              <p className="text-xs text-ink dark:text-ink-dark leading-relaxed">
                {ref.mandate}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
