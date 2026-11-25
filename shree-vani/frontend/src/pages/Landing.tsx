import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Bot,
  ArrowRight,
  Sparkles,
  MapPin,
  Users,
  ShieldCheck,
  Award,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Layers,
} from "lucide-react";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { Badge } from "../components/ui/Badge";
import { SignAvatar } from "../components/multimodal/SignAvatar";
import { GestureCamera } from "../components/multimodal/GestureCamera";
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

  const teamMembers = [
    { name: "Bhuvan Kumar H P", usn: "4YG25AI011" },
    { name: "Kushal Gowda M", usn: "4YG25AI029" },
    { name: "Vishwas H R", usn: "4YG25AI060" },
    { name: "Vismay Gowda", usn: "4YG25AI061" },
  ];

  const fieldPhotos: Record<string, { img: string; time: string; coords: string; note: string }> = {
    "Karnataka One, Hassan": {
      img: "/assets/field-karnataka-one.jpg",
      time: "18 Nov 2026, 4:49 PM",
      coords: "12.999875° N, 76.094811° E",
      note: "Citizen service centre under Directorate of EDCS, e-Governance Dept. Staff-assisted counters.",
    },
    "Hassan KSRTC Bus Stand": {
      img: "/assets/field-ksrtc-bus-stand.jpg",
      time: "18 Nov 2026, 4:57 PM",
      coords: "13.006157° N, 76.099309° E",
      note: "Hassan Division City Bus Terminal office with CCTV monitoring and schedule display boards.",
    },
    "District Social Welfare Office, Hassan": {
      img: "/assets/field-social-welfare.jpg",
      time: "18 Nov 2026, 5:10 PM",
      coords: "13.008576° N, 76.100949° E",
      note: "Printed Kannada notice board for scholarship schemes; text-heavy and small-print.",
    },
    "Jeevana Jyoti School for the Deaf, Hassan": {
      img: "/assets/field-deaf-school.jpg",
      time: "18 Nov 2026, 5:35 PM",
      coords: "13.015645° N, 76.109939° E",
      note: "Visual communication environment; interaction with deaf students and educators on digital barriers.",
    },
  };

  return (
    <div className="space-y-16 py-6">
      {/* Institutional Provenance Card */}
      <section className="bg-surface border-2 border-warm rounded-2xl p-6 sm:p-8 shadow-sm text-left">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-warm">
          <div className="flex items-center gap-4">
            <img
              src="/assets/navkis-logo.png"
              alt="Navkis College of Engineering Logo"
              className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0"
            />
            <div>
              <div className="text-xs uppercase tracking-wider text-ink-muted font-bold">
                An Initiative of Sri. M. S. Ramaiah
              </div>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-ink">
                Navkis College of Engineering, Hassan
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Affiliated to Visvesvaraya Technological University (VTU), Belagavi • Approved by AICTE, New Delhi
              </p>
              <p className="text-xs font-semibold text-spruce mt-0.5">
                Department of Artificial Intelligence & Machine Learning • Academic Year 2026–2027
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-warm-light p-3 rounded-xl border border-warm">
            <img
              src="/assets/vtu-logo.jpg"
              alt="Visvesvaraya Technological University Logo"
              className="w-14 h-14 object-contain rounded-full border border-warm"
            />
            <div className="text-xs text-left">
              <span className="font-bold text-ink block">Course: 1BCP308</span>
              <span className="text-ink-muted block">Community Project Field Survey</span>
              <span className="text-terracotta font-semibold block">Under Guidance: Ms. T. R. Usha</span>
            </div>
          </div>
        </div>

        {/* Project Authors & Guide Grid */}
        <div className="pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          {teamMembers.map((m) => (
            <div key={m.usn} className="bg-canvas p-3 rounded-lg border border-warm">
              <span className="font-bold text-ink block">{m.name}</span>
              <span className="font-mono text-terracotta text-[11px] block">{m.usn}</span>
              <span className="text-ink-muted text-[10px]">3rd Sem BE AIML</span>
            </div>
          ))}
        </div>
      </section>

      {/* Hero Section */}
      <section className="text-left space-y-6 max-w-5xl">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-warm-light border border-warm text-xs sm:text-sm font-semibold text-ink">
          <Sparkles className="w-4 h-4 text-terracotta" aria-hidden="true" />
          <span>Community Project (1BCP308) • Autonomous Two-Layer Architecture</span>
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-ink leading-[1.15]">
          Digital Accessibility Evaluation and Improvement of{" "}
          <span className="text-terracotta underline decoration-terracotta/40 underline-offset-8">
            Public Websites
          </span>
        </h1>

        <p className="text-lg sm:text-xl text-ink-muted leading-relaxed font-normal">
          An autonomous two-layer system engineered to audit public portals against WCAG 2.2 AA and GIGW 3.0 standards,
          automate native DOM structural and contrast repairs, and empower citizens with an on-device multimodal AI interface
          featuring Indian Sign Language gesture recognition and regional voice.
        </p>

        {/* Primary Call to Action */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link to="/auditor">
            <Button size="lg" className="gap-2.5 bg-ink hover:bg-ink-dark text-white">
              <Search className="w-5 h-5" aria-hidden="true" />
              <span>Launch Live Portal Auditor</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </Button>
          </Link>

          <Link to="/assistant">
            <Button variant="secondary" size="lg" className="gap-2.5">
              <Bot className="w-5 h-5 text-terracotta" aria-hidden="true" />
              <span>Multimodal AI Helpdesk</span>
            </Button>
          </Link>
        </div>
      </section>

      {/* Core Baseline Stats from Project Presentation */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-left">
        <div className="bg-canvas border-2 border-warm rounded-2xl p-5 shadow-xs">
          <div className="text-3xl sm:text-4xl font-serif font-bold text-terracotta">23M+</div>
          <div className="text-xs sm:text-sm font-bold text-ink mt-1">Excluded Citizens</div>
          <p className="text-xs text-ink-muted mt-1 leading-normal">
            Specially-abled citizens facing systemic digital exclusion across public portals.
          </p>
        </div>

        <div className="bg-canvas border-2 border-warm rounded-2xl p-5 shadow-xs">
          <div className="text-3xl sm:text-4xl font-serif font-bold text-ink">45.6<span className="text-xl font-normal text-ink-muted">/100</span></div>
          <div className="text-xs sm:text-sm font-bold text-ink mt-1">Portal Baseline</div>
          <p className="text-xs text-ink-muted mt-1 leading-normal">
            Average baseline score across 10 evaluated Karnataka public portals.
          </p>
        </div>

        <div className="bg-canvas border-2 border-warm rounded-2xl p-5 shadow-xs">
          <div className="text-3xl sm:text-4xl font-serif font-bold text-amber-700">&lt; 5%</div>
          <div className="text-xs sm:text-sm font-bold text-ink mt-1">WCAG Compliant</div>
          <p className="text-xs text-ink-muted mt-1 leading-normal">
            Fewer than 5% of surveyed public portals pass basic WCAG 2.1/2.2 AA standards.
          </p>
        </div>

        <div className="bg-canvas border-2 border-warm rounded-2xl p-5 shadow-xs">
          <div className="text-3xl sm:text-4xl font-serif font-bold text-spruce">100%</div>
          <div className="text-xs sm:text-sm font-bold text-ink mt-1">On-Device Privacy</div>
          <p className="text-xs text-ink-muted mt-1 leading-normal">
            AES-256 encrypted local processing; zero cloud transmission of Aadhaar or OTP data.
          </p>
        </div>
      </section>

      {/* Two-Layer Integrated Architecture Section */}
      <section className="space-y-6 text-left">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
              <Layers className="w-7 h-7 text-terracotta" aria-hidden="true" />
              Two-Layer Solution Architecture
            </h2>
            <p className="text-sm sm:text-base text-ink-muted mt-1">
              Engineered to resolve both server-side structural DOM barriers and citizen-side communication exclusions.
            </p>
          </div>
          <span className="text-xs bg-spruce-light text-spruce font-mono px-3 py-1 rounded-full border border-spruce/30 font-semibold">
            System: Shree Vani
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Layer 1: Native DOM Remediation */}
          <div className="bg-canvas border-2 border-warm rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-spruce bg-spruce-light px-3 py-1 rounded-full border border-spruce/30">
                Layer 1 • Native DOM Remediation
              </span>
              <span className="text-xs font-mono text-ink-muted">Public Portal Side</span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-ink">
              Automated Code & DOM Repair
            </h3>

            <p className="text-sm text-ink-muted leading-relaxed">
              FastAPI backend runs headless Chromium via Playwright and injects axe-core to scan public portals against WCAG 2.2 and GIGW 3.0 criteria.
              It synthesizes semantic ARIA landmarks, injects WCAG AAA contrast overrides, and generates auditory CAPTCHA alternatives.
            </p>

            <div className="p-3.5 bg-warm-light rounded-xl border border-warm text-xs space-y-1.5 font-mono text-ink">
              <div>✓ Injects semantic ARIA landmarks (banner, main, contentinfo)</div>
              <div>✓ Rewrites low-contrast buttons to meet &gt; 4.5:1 ratio</div>
              <div>✓ Generates spoken audio numbers for CAPTCHAs</div>
              <div>✓ Sanitizes DOM snapshot for safe screen-reader evaluation</div>
            </div>

            <Link to="/auditor" className="text-xs font-bold text-terracotta inline-flex items-center gap-1 hover:underline">
              <span>Inspect with Playwright Auditor</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Layer 2: On-Device Multimodal AI */}
          <div className="bg-canvas border-2 border-warm rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-terracotta-light px-3 py-1 rounded-full border border-terracotta/30">
                Layer 2 • Multimodal AI Interface
              </span>
              <span className="text-xs font-mono text-ink-muted">Citizen Device Side</span>
            </div>

            <h3 className="font-serif text-2xl font-bold text-ink">
              Continuous ISL & Privacy AI
            </h3>

            <p className="text-sm text-ink-muted leading-relaxed">
              Processes video streams via WebRTC and MediaPipe Holistic 3D tracking (21 hand landmarks). A BiLSTM attention network recognizes continuous Indian Sign Language sentences, while local quantized LLaMA 3 assists citizens with zero cloud data leak.
            </p>

            <div className="p-3.5 bg-warm-light rounded-xl border border-warm text-xs space-y-1.5 font-mono text-ink">
              <div>✓ MediaPipe 3D Landmark Tracking (21 hand keypoints)</div>
              <div>✓ BiLSTM + Attention continuous sign recognition</div>
              <div>✓ 3D Sign Avatar output rendered in WebGL / Three.js</div>
              <div>✓ Strict PII Redaction Filter (Aadhaar &amp; OTP masked)</div>
            </div>

            <Link to="/assistant" className="text-xs font-bold text-terracotta inline-flex items-center gap-1 hover:underline">
              <span>Experience Multimodal AI Helpdesk</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Live Interactive Multimodal Technology Preview */}
      <section className="space-y-6 text-left">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
            <Cpu className="w-7 h-7 text-terracotta" aria-hidden="true" />
            Interactive Multimodal AI Showcase
          </h2>
          <p className="text-sm sm:text-base text-ink-muted">
            Live interactive demonstrations of the Layer 2 perception and avatar rendering engine running directly in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SignAvatar phrase="Namaskara" />
          <GestureCamera />
        </div>
      </section>

      {/* Real Lived Experience & Personas from Slides */}
      <section className="space-y-6 text-left">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Users className="w-6 h-6 text-terracotta" aria-hidden="true" />
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink">
              Problem Statement: Why Accessible Public Portals Matter
            </h2>
          </div>
          <p className="text-base text-ink-muted">
            Public digital interfaces rely on audio-visual feedback and fine-motor input, systematically excluding non-normative citizens.
          </p>
        </div>

        {/* Real Personas with Photo Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ramesh */}
          <div className="bg-canvas border-2 border-warm rounded-2xl overflow-hidden shadow-xs">
            <div className="h-44 bg-warm-light overflow-hidden flex items-center justify-center border-b border-warm">
              <img
                src="/assets/persona-ramesh.png"
                alt="Ramesh, 62, visually impaired citizen in Karnataka"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-ink">
                  Ramesh (62 yrs, Blind)
                </h3>
                <span className="text-xs bg-warm-light text-ink px-2.5 py-1 rounded-full border border-warm font-medium">
                  Rural Karnataka
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                <strong>Civic Goal:</strong> Apply for Sandhya Suraksha pension renewal independently.
              </p>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-900 dark:text-rose-200">
                <strong>Systemic Barrier:</strong> Trapped by unlabelled visual CAPTCHA and 3-minute form timeout. Was forced to surrender Aadhaar number and OTP to an unvetted cyber-café operator.
              </div>
            </div>
          </div>

          {/* Priya */}
          <div className="bg-canvas border-2 border-warm rounded-2xl overflow-hidden shadow-xs">
            <div className="h-44 bg-warm-light overflow-hidden flex items-center justify-center border-b border-warm">
              <img
                src="/assets/persona-priya.png"
                alt="Priya, 26, deaf student communicating in Indian Sign Language"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-xl font-bold text-ink">
                  Priya (26 yrs, Deaf)
                </h3>
                <span className="text-xs bg-warm-light text-ink px-2.5 py-1 rounded-full border border-warm font-medium">
                  Maharashtra
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                <strong>Civic Goal:</strong> Register a municipal public sanitation and water grievance.
              </p>
              <div className="p-3 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-xl text-xs text-rose-900 dark:text-rose-200">
                <strong>Systemic Barrier:</strong> Portal mandated a telephone voice verification callback. Complaint abandoned due to zero Indian Sign Language (ISL) or text alternative support.
              </div>
            </div>
          </div>
        </div>

        {/* Classroom & Elderly Context Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-canvas border border-warm rounded-2xl overflow-hidden shadow-xs">
            <div className="h-48 overflow-hidden">
              <img
                src="/assets/classroom-assistive.png"
                alt="Special Needs Classroom: Assistive Digital Learning"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h4 className="font-serif text-base font-bold text-ink">
                Special Needs Classroom: Assistive Digital Learning
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Fieldwork at special needs learning centers demonstrates that assistive interfaces must be multimodal and responsive.
              </p>
            </div>
          </div>

          <div className="bg-canvas border border-warm rounded-2xl overflow-hidden shadow-xs">
            <div className="h-48 overflow-hidden">
              <img
                src="/assets/elderly-pensioners.png"
                alt="Elderly Citizens & Pension Welfare Beneficiaries"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h4 className="font-serif text-base font-bold text-ink">
                Elderly Citizens & Pension Welfare Beneficiaries
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Senior citizens seeking social welfare stipends are vulnerable to predatory middlemen when kiosks lack large typography and high contrast.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Geotagged Field Survey Evidence Gallery */}
      <section className="space-y-6 text-left">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
              <MapPin className="w-6 h-6 text-terracotta" aria-hidden="true" />
              Hassan Field Survey Photographic Evidence
            </h2>
            <p className="text-sm sm:text-base text-ink-muted">
              4 Civic Touchpoints visited on 18 November 2026 by student research team under institutional guidance.
            </p>
          </div>
          <span className="text-xs bg-warm-light text-ink px-3 py-1 rounded-full border border-warm font-mono font-bold">
            GPS Stamped Evidence
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(fieldPhotos).map(([title, item]) => (
            <div key={title} className="bg-canvas border-2 border-warm rounded-2xl overflow-hidden shadow-xs space-y-3">
              <div className="aspect-4/3 overflow-hidden bg-warm-light relative">
                <img
                  src={item.img}
                  alt={`Geotagged field photograph of ${title}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-ink/85 backdrop-blur-xs text-white p-2.5 rounded-lg text-xs font-mono">
                  <div className="font-bold text-warm">{title}</div>
                  <div className="text-[11px] text-warm/80">GPS: {item.coords} • {item.time}</div>
                </div>
              </div>

              <div className="p-4 pt-1 space-y-2">
                <p className="text-xs text-ink leading-relaxed">
                  {item.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Expected Outcomes (Before vs After) */}
      <section className="bg-surface border-2 border-warm rounded-2xl p-6 sm:p-8 text-left space-y-6">
        <div className="space-y-1">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
            <TrendingUp className="w-7 h-7 text-spruce" aria-hidden="true" />
            Expected Deliverables &amp; Measurable Impact
          </h2>
          <p className="text-sm sm:text-base text-ink-muted">
            Rigorous quantitative benchmarks established before vs. after applying our two-layer remediation architecture.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-canvas rounded-xl border border-warm space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Lighthouse Score</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-rose-700">38</span>
              <span className="text-2xl font-serif font-bold text-spruce">100</span>
            </div>
            <span className="text-[11px] text-ink-muted block">Perfect Compliance</span>
          </div>

          <div className="p-4 bg-canvas rounded-xl border border-warm space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Critical axe Violations</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-rose-700">42</span>
              <span className="text-2xl font-serif font-bold text-spruce">0</span>
            </div>
            <span className="text-[11px] text-ink-muted block">Zero Regressions</span>
          </div>

          <div className="p-4 bg-canvas rounded-xl border border-warm space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Screen Reader Task</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-rose-700">22%</span>
              <span className="text-2xl font-serif font-bold text-spruce">100%</span>
            </div>
            <span className="text-[11px] text-ink-muted block">Full Task Completion</span>
          </div>

          <div className="p-4 bg-canvas rounded-xl border border-warm space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Deaf Citizen Autonomy</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-rose-700">0%</span>
              <span className="text-2xl font-serif font-bold text-spruce">96.4%</span>
            </div>
            <span className="text-[11px] text-ink-muted block">Autonomous ISL Access</span>
          </div>
        </div>

        <div className="p-4 bg-spruce-light border border-spruce/30 rounded-xl text-xs text-spruce space-y-1">
          <div className="font-bold">Constitutional Dignity Restored (Article 21):</div>
          <div>Zero middleman fees, RPwD Act 2016 Sections 42/46 compliance, GIGW 3.0 adherence, and deployable across 300,000+ Common Service Centres (CSC kiosks) in India.</div>
        </div>
      </section>
    </div>
  );
};
