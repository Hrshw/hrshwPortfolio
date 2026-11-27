"use client";

import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { track } from "@vercel/analytics";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import Magnetic from "@/components/ui/MagneticButton";
import InteractiveHeadline from "@/components/hero/InteractiveHeadline";
import type { HeroSystemKey } from "@/components/3d/HeroSculptureCanvas";

const HeroSculptureCanvas = dynamic(
  () => import("@/components/3d/HeroSculptureCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center">
        <div className="w-44 h-44 rounded-full bg-gradient-to-tr from-cyan-500/20 via-violet-500/15 to-emerald-500/20 blur-2xl animate-pulse" />
      </div>
    ),
  }
);

interface HeroProps {
  customTagline?: string;
  heading?: string;
  headingAccent?: string;
  eyebrow?: string;
}

const STATS = [
  { value: "4+", label: "Production SaaS" },
  { value: "35%", label: "Avg AWS Cost Cut" },
  { value: "10M+", label: "Traces Processed" },
  { value: "99.9%", label: "Check Success" },
];

const HERO_SYSTEMS: {
  key: HeroSystemKey;
  name: string;
  formation: string;
  metric: string;
  summary: string;
  insightHref: string;
  accentDot: string;
}[] = [
  {
    key: "observyze",
    name: "Observyze",
    formation: "NEURAL TRACE LATTICE",
    metric: "2M+ traces/mo · 0.4ms overhead",
    summary: "Zero-trust AI observability with local in-memory PII scrubbing & hybrid evals.",
    insightHref: "/insights/observyze-llm-pipeline-audit",
    accentDot: "bg-cyan-400",
  },
  {
    key: "pulseguard",
    name: "PulseGuard",
    formation: "GLOBAL MERIDIAN RADAR",
    metric: "500+ endpoints · 99.9% checks",
    summary: "Event-driven ECS Fargate + BullMQ monitoring with Z-score anomaly filtering.",
    insightHref: "/insights/pulseguard-realtime-monitoring-anomalies",
    accentDot: "bg-emerald-400",
  },
  {
    key: "subtrackhub",
    name: "SubTrackHub",
    formation: "MULTI-CLOUD STRATUM",
    metric: "35% avg AWS spend reduction",
    summary: "Multi-cloud billing telemetry paired with Gemini FinOps optimization plans.",
    insightHref: "/insights/subtrackhub-cloud-cost-optimization",
    accentDot: "bg-violet-400",
  },
  {
    key: "env-secret-lock",
    name: "env-secret-lock",
    formation: "CIPHER HELIX SHIELD",
    metric: "AES-256-GCM · 5+ eng teams",
    summary: "Zero-knowledge local secret manager CLI with Git pre-commit leak protection.",
    insightHref: "/insights/env-secret-lock-cryptography",
    accentDot: "bg-amber-400",
  },
];

const DEFAULT_EYEBROW = "Full-Stack · Cloud Infrastructure · AI Systems";

function cleanEyebrow(raw: string): string {
  return raw.replace(/^\/\/\s*/, "").trim();
}

export default function HeroSection({
  customTagline,
  heading,
  headingAccent,
  eyebrow = DEFAULT_EYEBROW,
}: HeroProps) {
  const [activeSystem, setActiveSystem] = useState<HeroSystemKey>("observyze");
  const currentSys = HERO_SYSTEMS.find((s) => s.key === activeSystem) ?? HERO_SYSTEMS[0];
  const eyebrowText = cleanEyebrow(eyebrow);

  // Compact editorial Hero used on /specialization/[slug] sub-pages
  if (heading) {
    return (
      <section className="pt-32 pb-16 px-6 md:px-12 relative z-10">
        <div className="max-w-5xl">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 flex items-center gap-2.5"
          >
            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">{"//"}</span>
            {eyebrowText}
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.035em] leading-[1.04] text-zinc-950 dark:text-white"
          >
            {heading}
            {headingAccent && (
              <>
                {" "}
                <span className="bg-gradient-to-r from-cyan-600 to-emerald-600 dark:from-cyan-400 dark:to-emerald-400 bg-clip-text text-transparent">
                  {headingAccent}
                </span>
              </>
            )}
          </motion.h1>

          {customTagline && (
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 text-lg md:text-xl text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed"
            >
              {customTagline}
            </motion.p>
          )}
        </div>
      </section>
    );
  }

  // Flagship Homepage Asymmetric Observatory Hero
  return (
    <section
      id="section-hero"
      className="relative flex items-center pt-24 pb-12 md:pt-28 md:pb-16 px-6 md:px-12 z-10"
    >
      <div className="w-full relative border border-slate-900/10 dark:border-white/10 rounded-[2rem] bg-white/95 dark:bg-[#08090E]/90 backdrop-blur-xl surface-specular overflow-hidden">
        <BlueprintCrosshairs />

        {/* Subtle internal blueprint hairline background */}
        <div className="absolute inset-0 bg-blueprint-grid opacity-55 pointer-events-none" aria-hidden="true" />
        <div
          className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -right-20 w-[440px] h-[440px] rounded-full bg-violet-500/10 blur-[130px] pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* LEFT COLUMN (7 cols): Authoritative Engineering Identity */}
          <div className="lg:col-span-7 p-6 sm:p-9 lg:p-11 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-900/[0.08] dark:border-white/[0.08]">
            <div>
              {/* Eyebrow status strip */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-slate-900/[0.1] dark:border-white/[0.1] bg-slate-900/[0.03] dark:bg-white/[0.04] mb-6"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-200">
                  {eyebrowText}
                </span>
              </motion.div>

              {/* Main Display H1 — Signature Interactive "Designing scalable systems." */}
              <InteractiveHeadline />

              {/* Sharp technical summary */}
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 text-base sm:text-[17px] text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl"
              >
                {customTagline ||
                  "Cloud & Full-Stack Engineer building event-driven AWS infrastructure, high-throughput Node.js services, and traceable AI observability platforms — and documenting the real architecture trade-offs behind them."}
              </motion.p>

              {/* Primary CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-7 flex flex-wrap items-center gap-3"
              >
                <Magnetic>
                  <a
                    href="#section-projects"
                    onClick={(e) => {
                      e.preventDefault();
                      document.getElementById("section-projects")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-semibold tracking-tight hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg shadow-slate-900/15 dark:shadow-white/5"
                  >
                    <span>Explore Systems</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                  </a>
                </Magnetic>

                <Magnetic>
                  <Link
                    href="/insights"
                    onClick={() => track("cta_click", { cta: "read_insights", location: "hero" })}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-slate-900/15 dark:border-white/15 bg-white dark:bg-white/[0.04] text-zinc-900 dark:text-zinc-200 text-sm font-medium hover:border-cyan-600/60 dark:hover:border-cyan-400/50 hover:text-cyan-700 dark:hover:text-white transition-all"
                  >
                    <span>Engineering Writing</span>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </Link>
                </Magnetic>

                <a
                  href="/resume"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("cta_click", { cta: "download_resume", location: "hero" })}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-full text-sm font-mono text-zinc-700 dark:text-zinc-300 hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>Resume.pdf</span>
                </a>
              </motion.div>
            </div>

            {/* Bottom Verified Metric Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 pt-6 border-t border-slate-900/[0.08] dark:border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-5"
            >
              {STATS.map((stat) => (
                <div key={stat.label}>
                  <div className="font-display text-2xl sm:text-[1.75rem] font-bold tracking-tight text-zinc-950 dark:text-white tabular-nums">
                    {stat.value}
                  </div>
                  <div className="mt-0.5 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    {stat.label}
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* RIGHT COLUMN (5 cols): Recessed Studio Stage + 3D Kinetic Singularity + Live System HUD */}
          <div className="lg:col-span-5 relative flex flex-col justify-between min-h-[420px] lg:min-h-[500px] bg-[radial-gradient(ellipse_at_center,#e4ebf5_0%,#edf2f8_62%,#e2e8f0_100%)] dark:bg-[radial-gradient(ellipse_at_center,#0b101d_0%,#06070c_70%,#040508_100%)]">
            {/* Top Telemetry Header Overlay */}
            <div className="relative z-20 flex items-center justify-between px-5 pt-4 pointer-events-none">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/65 backdrop-blur-md border border-slate-900/[0.1] dark:border-white/[0.1] font-mono text-[10px] tracking-widest uppercase text-zinc-800 dark:text-zinc-200 shadow-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${currentSys.accentDot}`} />
                {currentSys.formation}
              </div>
              <span className="font-mono text-[10px] text-slate-600 dark:text-zinc-400 hidden sm:inline">
                DRAG TO ORBIT · CLICK PULSE
              </span>
            </div>

            {/* Interactive 3D WebGL Sculpture Stage */}
            <div className="flex-1 min-h-[260px] sm:min-h-[300px] relative">
              <HeroSculptureCanvas activeSystem={activeSystem} />
            </div>

            {/* Docked Interactive System Selector HUD */}
            <div className="relative z-20 p-4 sm:p-5 border-t border-slate-900/10 dark:border-white/10 bg-white/95 dark:bg-[#090A10]/95 backdrop-blur-xl">
              {/* Morph pills */}
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {HERO_SYSTEMS.map((sys) => {
                  const active = sys.key === activeSystem;
                  return (
                    <button
                      key={sys.key}
                      type="button"
                      onClick={() => setActiveSystem(sys.key)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-mono transition-all ${
                        active
                          ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold shadow-sm"
                          : "bg-slate-900/[0.06] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                    >
                      {sys.name}
                    </button>
                  );
                })}
              </div>

              {/* Active system telemetry readout */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] text-cyan-700 dark:text-cyan-400 font-semibold">
                    {currentSys.metric}
                  </div>
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed mt-0.5 line-clamp-2">
                    {currentSys.summary}
                  </p>
                </div>
                <Link
                  href={currentSys.insightHref}
                  className="shrink-0 mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full border border-slate-900/15 dark:border-white/15 bg-white dark:bg-white/[0.04] hover:border-cyan-600 text-zinc-800 dark:text-zinc-200 hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors"
                  aria-label={`Read engineering insight for ${currentSys.name}`}
                  title="Read Engineering Insight"
                >
                  <svg className="w-3.5 h-3.5 -rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                  </svg>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
