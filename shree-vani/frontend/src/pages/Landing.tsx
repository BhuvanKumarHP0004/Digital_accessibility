import React from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Bot,
  ArrowRight,
  ClipboardCheck,
  Wrench,
  HelpCircle,
} from "lucide-react";
import { Button } from "../components/ui/Button";

export const Landing: React.FC = () => {
  return (
    <div className="space-y-16 py-10">
      {/* Hero Section */}
      <section className="text-left max-w-4xl space-y-6">
        <h1 className="font-fraunces text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-ink dark:text-ink-dark leading-tight">
          Making public websites accessible for every citizen
        </h1>

        <p className="text-base sm:text-lg text-ink-muted dark:text-ink-light leading-relaxed max-w-2xl">
          An open-source tool that audits government and public portals against WCAG 2.2 AA
          and GIGW 3.0 standards, identifies barriers, and helps fix them — so that every
          citizen, regardless of ability, can use digital services independently.
        </p>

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
              <span>Ask the AI assistant</span>
            </Button>
          </Link>
        </div>
      </section>

      {/* How It Works – 3 Steps */}
      <section className="space-y-6">
        <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
          How it works
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {[
            {
              step: 1,
              icon: ClipboardCheck,
              title: "Check",
              desc: "Enter a public website URL. The system runs a headless browser audit using axe-core and Playwright, testing against WCAG 2.2 AA and GIGW 3.0 rules.",
            },
            {
              step: 2,
              icon: Wrench,
              title: "Fix",
              desc: "Review each violation with its WCAG criterion, severity, and a code-level suggestion. The remediation panel shows you exactly what to change.",
            },
            {
              step: 3,
              icon: HelpCircle,
              title: "Help",
              desc: "Ask the AI assistant about any accessibility concept, standard, or violation. It explains in plain language and links to official references.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 space-y-3 shadow-warm"
            >
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 rounded-full bg-peepal-50 text-peepal-500 font-bold text-lg border border-peepal-500/20">
                  {item.step}
                </span>
                <item.icon className="w-5 h-5 text-peepal-500" aria-hidden="true" />
              </div>
              <h3 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
                {item.title}
              </h3>
              <p className="text-sm text-ink-muted dark:text-ink-light leading-relaxed">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why This Matters – Honest Stats */}
      <section className="space-y-6">
        <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink dark:text-ink-dark">
          Why this matters
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 space-y-2">
            <div className="text-3xl font-fraunces font-bold text-peepal-500">
              45.6<span className="text-lg font-normal text-ink-muted">/100</span>
            </div>
            <p className="text-sm font-semibold text-ink dark:text-ink-dark">Average portal score</p>
            <p className="text-xs text-ink-muted leading-relaxed">
              Baseline accessibility score across 10 evaluated Karnataka government portals.
            </p>
            <p className="text-xs text-ink-light italic">
              Source: Project field survey, Nov 2026
            </p>
          </div>

          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 space-y-2">
            <div className="text-3xl font-fraunces font-bold text-terracotta">
              &lt; 5%
            </div>
            <p className="text-sm font-semibold text-ink dark:text-ink-dark">Pass basic WCAG AA</p>
            <p className="text-xs text-ink-muted leading-relaxed">
              Fewer than 5% of surveyed Indian public portals meet WCAG 2.1/2.2 AA requirements.
            </p>
            <p className="text-xs text-ink-light italic">
              Source: GIGW compliance reports, 2024
            </p>
          </div>

          <div className="bg-white dark:bg-surface-dark border-2 border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 space-y-2">
            <div className="text-3xl font-fraunces font-bold text-saffron">
              23M+
            </div>
            <p className="text-sm font-semibold text-ink dark:text-ink-dark">Citizens with disabilities</p>
            <p className="text-xs text-ink-muted leading-relaxed">
              People in India who face systemic barriers accessing public digital services.
            </p>
            <p className="text-xs text-ink-light italic">
              Source: Census of India, 2011
            </p>
          </div>
        </div>
      </section>

      {/* About this project – brief */}
      <section className="bg-warm-light dark:bg-softfill-dark border border-borderfriendly dark:border-borderfriendly-dark rounded-friendly-lg p-6 sm:p-8 space-y-3">
        <h2 className="font-fraunces text-xl font-bold text-ink dark:text-ink-dark">
          About this project
        </h2>
        <p className="text-sm text-ink-muted dark:text-ink-light leading-relaxed max-w-3xl">
          This is an academic community project (1BCP308) by the Department of Artificial
          Intelligence &amp; Machine Learning, Navkis College of Engineering, Hassan, under
          Visvesvaraya Technological University. It was built as a working prototype to
          demonstrate how automated accessibility auditing can help make public websites
          usable for everyone.
        </p>
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-peepal-500 hover:text-peepal-700 dark:text-peepal-100"
        >
          Learn more about the project
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
};
