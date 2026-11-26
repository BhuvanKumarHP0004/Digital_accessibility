import React, { useState, useEffect } from "react";
import {
  MapPin,
  Users,
  ShieldCheck,
  TrendingUp,
  Layers,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { api, type FieldObservation, type LegalReference, type Persona } from "../lib/api";

export const About: React.FC = () => {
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
    <div className="space-y-16 py-8 text-left">
      {/* Page Header */}
      <section>
        <h1 className="font-fraunces text-3xl sm:text-4xl font-bold text-ink dark:text-ink-dark">
          About this project
        </h1>
        <p className="text-base text-ink-muted dark:text-ink-light mt-2 max-w-3xl leading-relaxed">
          Digital Accessibility Evaluation and Improvement of Public Websites is an academic
          community project exploring how automated tools can help make government portals
          usable for every citizen.
        </p>
      </section>

      {/* Institutional Provenance Card */}
      <section className="bg-white dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 sm:p-8 shadow-warm">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-6 border-b border-borderfriendly">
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
              <h2 className="font-fraunces text-xl sm:text-2xl font-bold text-ink dark:text-ink-dark">
                Navkis College of Engineering, Hassan
              </h2>
              <p className="text-xs sm:text-sm text-ink-muted">
                Affiliated to Visvesvaraya Technological University (VTU), Belagavi • Approved by AICTE, New Delhi
              </p>
              <p className="text-xs font-semibold text-peepal-500 mt-0.5">
                Department of Artificial Intelligence &amp; Machine Learning • Academic Year 2026–2027
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 bg-warm-light dark:bg-softfill-dark p-3 rounded-friendly border border-borderfriendly">
            <img
              src="/assets/vtu-logo.jpg"
              alt="Visvesvaraya Technological University Logo"
              className="w-14 h-14 object-contain rounded-full border border-borderfriendly"
            />
            <div className="text-xs text-left">
              <span className="font-bold text-ink dark:text-ink-dark block">Course: 1BCP308</span>
              <span className="text-ink-muted block">Community Project Field Survey</span>
              <span className="text-peepal-500 font-semibold block">Under Guidance: Ms. T. R. Usha</span>
            </div>
          </div>
        </div>

        {/* Team Members */}
        <div className="pt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          {teamMembers.map((m) => (
            <div key={m.usn} className="bg-warm-light dark:bg-softfill-dark p-3 rounded-friendly border border-borderfriendly">
              <span className="font-bold text-ink dark:text-ink-dark block">{m.name}</span>
              <span className="font-mono text-peepal-500 text-xs block">{m.usn}</span>
              <span className="text-ink-muted text-xs">3rd Sem BE AIML</span>
            </div>
          ))}
        </div>
      </section>

      {/* Two-Layer Architecture */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Layers className="w-6 h-6 text-peepal-500" aria-hidden="true" />
          <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
            Two-layer solution architecture
          </h2>
        </div>
        <p className="text-sm text-ink-muted max-w-3xl">
          The system addresses barriers on two fronts: server-side structural DOM repair
          and citizen-side communication support.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg p-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-peepal-500 bg-peepal-50 px-3 py-1 rounded-full border border-peepal-500/20">
              Layer 1 • DOM Remediation
            </span>
            <h3 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
              Automated code and DOM repair
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              FastAPI backend runs headless Chromium via Playwright and injects axe-core to scan
              public portals against WCAG 2.2 and GIGW 3.0 criteria. It synthesises semantic
              ARIA landmarks and generates contrast overrides.
            </p>
            <div className="p-3 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly text-xs space-y-1 font-mono text-ink dark:text-ink-dark">
              <div>✓ Injects semantic ARIA landmarks</div>
              <div>✓ Rewrites low-contrast buttons to meet &gt; 4.5:1 ratio</div>
              <div>✓ Generates spoken audio alternatives for CAPTCHAs</div>
              <div>✓ Sanitises DOM snapshot for screen-reader evaluation</div>
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg p-6 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-terracotta bg-terracotta-light px-3 py-1 rounded-full border border-terracotta/20">
              Layer 2 • Multimodal AI
            </span>
            <h3 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
              On-device AI assistance
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed">
              Planned features include Indian Sign Language gesture recognition via MediaPipe,
              a 3D sign avatar, and regional voice input — all processed locally for privacy.
            </p>
            <div className="p-3 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly text-xs space-y-1 font-mono text-ink dark:text-ink-dark">
              <div>✓ MediaPipe 3D landmark tracking (21 hand keypoints)</div>
              <div>✓ BiLSTM + Attention sign recognition (planned)</div>
              <div>✓ 3D Sign Avatar output in WebGL / Three.js (demo)</div>
              <div>✓ PII redaction filter (Aadhaar &amp; OTP masking)</div>
            </div>
          </div>
        </div>
      </section>

      {/* Personas */}
      <section className="space-y-6">
        <div className="flex items-center gap-2">
          <Users className="w-6 h-6 text-peepal-500" aria-hidden="true" />
          <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
            Who this is for
          </h2>
        </div>
        <p className="text-sm text-ink-muted">
          Two illustrative personas from project research showing the barriers citizens face.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Ramesh */}
          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg overflow-hidden">
            <div className="h-44 bg-warm-light overflow-hidden flex items-center justify-center border-b border-borderfriendly">
              <img
                src="/assets/persona-ramesh.png"
                alt="Ramesh, 62, visually impaired citizen in Karnataka"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-fraunces text-lg font-bold text-ink dark:text-ink-dark">
                  Ramesh (62 yrs, Blind)
                </h3>
                <span className="text-xs bg-warm-light text-ink px-2.5 py-1 rounded-full border border-borderfriendly font-medium">
                  Rural Karnataka
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                <strong>Civic goal:</strong> Apply for Sandhya Suraksha pension renewal independently.
              </p>
              <div className="p-3 bg-terracotta-light border border-terracotta/20 rounded-friendly text-xs text-terracotta">
                <strong>Barrier:</strong> Trapped by unlabelled visual CAPTCHA and 3-minute form timeout. Was forced to surrender Aadhaar and OTP to an unvetted cyber-café operator.
              </div>
            </div>
          </div>

          {/* Priya */}
          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg overflow-hidden">
            <div className="h-44 bg-warm-light overflow-hidden flex items-center justify-center border-b border-borderfriendly">
              <img
                src="/assets/persona-priya.png"
                alt="Priya, 26, deaf student communicating in Indian Sign Language"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-fraunces text-lg font-bold text-ink dark:text-ink-dark">
                  Priya (26 yrs, Deaf)
                </h3>
                <span className="text-xs bg-warm-light text-ink px-2.5 py-1 rounded-full border border-borderfriendly font-medium">
                  Maharashtra
                </span>
              </div>
              <p className="text-xs text-ink-muted">
                <strong>Civic goal:</strong> Register a municipal public sanitation and water grievance.
              </p>
              <div className="p-3 bg-terracotta-light border border-terracotta/20 rounded-friendly text-xs text-terracotta">
                <strong>Barrier:</strong> Portal mandated a telephone voice verification callback. Complaint abandoned due to zero ISL or text alternative support.
              </div>
            </div>
          </div>
        </div>

        {/* Classroom & Elderly Context Photos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-white dark:bg-surface-dark border border-borderfriendly rounded-friendly-lg overflow-hidden">
            <div className="h-48 overflow-hidden">
              <img
                src="/assets/classroom-assistive.png"
                alt="Special Needs Classroom: Assistive Digital Learning"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h4 className="font-fraunces text-base font-bold text-ink dark:text-ink-dark">
                Special needs classroom
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Fieldwork at special needs learning centres demonstrates that assistive interfaces must be multimodal and responsive.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-surface-dark border border-borderfriendly rounded-friendly-lg overflow-hidden">
            <div className="h-48 overflow-hidden">
              <img
                src="/assets/elderly-pensioners.png"
                alt="Elderly Citizens and Pension Welfare Beneficiaries"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-4">
              <h4 className="font-fraunces text-base font-bold text-ink dark:text-ink-dark">
                Elderly citizens and pension welfare
              </h4>
              <p className="text-xs text-ink-muted mt-1">
                Senior citizens seeking social welfare stipends are vulnerable to predatory middlemen when kiosks lack large typography and high contrast.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Geotagged Field Survey Gallery */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <MapPin className="w-6 h-6 text-peepal-500" aria-hidden="true" />
              <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
                Field survey evidence
              </h2>
            </div>
            <p className="text-sm text-ink-muted mt-1">
              4 civic touchpoints visited on 18 November 2026 by the student research team.
            </p>
          </div>
          <span className="text-xs bg-warm-light text-ink px-3 py-1 rounded-full border border-borderfriendly font-mono font-bold">
            GPS Stamped
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {Object.entries(fieldPhotos).map(([title, item]) => (
            <div key={title} className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg overflow-hidden space-y-3">
              <div className="aspect-4/3 overflow-hidden bg-warm-light relative">
                <img
                  src={item.img}
                  alt={`Geotagged field photograph of ${title}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 right-2 bg-black/75 backdrop-blur-sm text-white p-2.5 rounded-friendly text-xs font-mono">
                  <div className="font-bold">{title}</div>
                  <div className="text-xs opacity-80">GPS: {item.coords} • {item.time}</div>
                </div>
              </div>

              <div className="p-4 pt-1 space-y-2">
                <p className="text-xs text-ink dark:text-ink-dark leading-relaxed">
                  {item.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Expected Outcomes */}
      <section className="bg-white dark:bg-surface-dark border-2 border-borderfriendly rounded-friendly-lg p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-peepal-500" aria-hidden="true" />
            <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
              Expected outcomes
            </h2>
          </div>
          <p className="text-sm text-ink-muted">
            These are project <strong>targets</strong>, not measured results. They represent the improvements we aim to demonstrate.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Lighthouse Score</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-terracotta">38</span>
              <span className="text-2xl font-fraunces font-bold text-peepal-500">100</span>
            </div>
            <span className="text-xs text-ink-muted block">Target</span>
          </div>

          <div className="p-4 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Critical Violations</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-terracotta">42</span>
              <span className="text-2xl font-fraunces font-bold text-peepal-500">0</span>
            </div>
            <span className="text-xs text-ink-muted block">Target</span>
          </div>

          <div className="p-4 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Screen Reader Task</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-terracotta">22%</span>
              <span className="text-2xl font-fraunces font-bold text-peepal-500">100%</span>
            </div>
            <span className="text-xs text-ink-muted block">Target</span>
          </div>

          <div className="p-4 bg-warm-light dark:bg-softfill-dark rounded-friendly border border-borderfriendly space-y-1">
            <span className="text-xs text-ink-muted uppercase font-bold block">Deaf Citizen Autonomy</span>
            <div className="flex items-baseline gap-2">
              <span className="text-sm line-through text-terracotta">0%</span>
              <span className="text-2xl font-fraunces font-bold text-peepal-500">96.4%</span>
            </div>
            <span className="text-xs text-ink-muted block">Target</span>
          </div>
        </div>

        <div className="p-4 bg-peepal-50 border border-peepal-500/20 rounded-friendly text-xs text-peepal-500 space-y-1">
          <div className="font-bold flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            Legal and constitutional references
          </div>
          <div>
            RPwD Act 2016 Sections 42 &amp; 46 • Constitution of India Article 21 • GIGW 3.0 / WCAG 2.2 AA
          </div>
        </div>
      </section>

      {/* Back to home */}
      <div className="pb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-peepal-500 hover:text-peepal-700"
        >
          <ArrowRight className="w-4 h-4 rotate-180" aria-hidden="true" />
          Back to home
        </Link>
      </div>
    </div>
  );
};
