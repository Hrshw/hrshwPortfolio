"use client";

import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { capabilities } from "@/lib/capabilities";
import SectionHeader from "@/components/ui/SectionHeader";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import { ensureGsapPlugins, Flip, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

interface StackTool {
  name: string;
  category: "Cloud & Ops" | "Backend & Data" | "AI & LLM" | "Frontend & Security";
  domains: string[];
}

const CORE_STACK: StackTool[] = [
  // Backend & Data
  { name: "Node.js", category: "Backend & Data", domains: ["aws-developer", "full-stack-developer", "node-js-developer", "ai-engineer", "serverless-engineer"] },
  { name: "TypeScript", category: "Backend & Data", domains: ["aws-developer", "full-stack-developer", "node-js-developer", "ai-engineer"] },
  { name: "Python (FastAPI)", category: "Backend & Data", domains: ["aws-developer", "ai-engineer", "cloud-engineer"] },
  { name: "Express.js", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer"] },
  { name: "Fastify", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer", "ai-engineer"] },
  { name: "Socket.IO", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer"] },
  { name: "MongoDB", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer", "ai-engineer", "aws-developer"] },
  { name: "PostgreSQL (Neon)", category: "Backend & Data", domains: ["cloud-engineer", "aws-developer", "full-stack-developer", "node-js-developer"] },
  { name: "Drizzle ORM", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer"] },
  { name: "Redis & Pub/Sub", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer", "ai-engineer", "serverless-engineer"] },
  { name: "BullMQ", category: "Backend & Data", domains: ["full-stack-developer", "node-js-developer", "serverless-engineer"] },
  { name: "DynamoDB", category: "Backend & Data", domains: ["cloud-engineer", "aws-developer", "ai-engineer", "serverless-engineer"] },

  // AI & LLM
  { name: "Google Gemini API", category: "AI & LLM", domains: ["ai-engineer", "full-stack-developer"] },
  { name: "Qwen 2.5 / vLLM / Ollama", category: "AI & LLM", domains: ["ai-engineer", "cloud-engineer"] },
  { name: "RAG & Atlas Vector", category: "AI & LLM", domains: ["ai-engineer", "full-stack-developer"] },
  { name: "GCP Vision OCR", category: "AI & LLM", domains: ["ai-engineer", "cloud-engineer"] },
  { name: "Google Translate v3", category: "AI & LLM", domains: ["ai-engineer", "cloud-engineer"] },
  { name: "RunPod Serverless GPU", category: "AI & LLM", domains: ["ai-engineer", "serverless-engineer", "cloud-engineer"] },

  // Cloud & Ops
  { name: "AWS Lambda", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer", "serverless-engineer"] },
  { name: "API Gateway & SQS", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer", "serverless-engineer"] },
  { name: "ECS / Fargate", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer", "serverless-engineer"] },
  { name: "AWS CDK & CI/CD", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer", "serverless-engineer"] },
  { name: "EC2 · S3 · CloudFront", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer", "serverless-engineer"] },
  { name: "Athena & QuickSight", category: "Cloud & Ops", domains: ["cloud-engineer", "aws-developer"] },
  { name: "GCP Cloud Run", category: "Cloud & Ops", domains: ["cloud-engineer", "serverless-engineer", "ai-engineer"] },
  { name: "Docker", category: "Cloud & Ops", domains: ["cloud-engineer", "serverless-engineer", "ai-engineer"] },
  { name: "GitHub Actions", category: "Cloud & Ops", domains: ["cloud-engineer", "full-stack-developer", "serverless-engineer"] },

  // Frontend & Security
  { name: "React 19", category: "Frontend & Security", domains: ["full-stack-developer"] },
  { name: "Next.js 16", category: "Frontend & Security", domains: ["full-stack-developer"] },
  { name: "Tailwind CSS", category: "Frontend & Security", domains: ["full-stack-developer"] },
  { name: "AWS KMS (AES-256-GCM)", category: "Frontend & Security", domains: ["cloud-engineer", "node-js-developer", "aws-developer"] },
  { name: "SAML 2.0 / OIDC SSO", category: "Frontend & Security", domains: ["cloud-engineer", "full-stack-developer", "node-js-developer"] },
  { name: "Jest · Supertest · Vitest", category: "Frontend & Security", domains: ["full-stack-developer", "node-js-developer"] },
];

const DOMAIN_ACCENTS = [
  "#22d3ee",
  "#10b981",
  "#a78bfa",
  "#38bdf8",
  "#f59e0b",
  "#34d399",
];

/**
 * Single-Screen Split-Console Architecture Capabilities Matrix with GSAP Flip + ScrambleText:
 *  - Hovering any domain illuminates its exact stack & metrics instantaneously.
 *  - Clicking a domain (or Show All) triggers GSAP `Flip` so matching production tools
 *    physically glide and pack to the front of the matrix in 60fps layout physics!
 */
export default function SkillsSection() {
  const [selectedSlug, setSelectedSlug] = useState<string>(capabilities[0].slug);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [showAllStack, setShowAllStack] = useState(false);

  const paused = useUniverseMotionPaused();
  const stackGridRef = useRef<HTMLDivElement>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const focusLabelRef = useRef<HTMLSpanElement>(null);

  const activeSlug = showAllStack ? null : (hoveredSlug ?? selectedSlug);
  const activeCapability = useMemo(
    () => capabilities.find((c) => c.slug === (hoveredSlug ?? selectedSlug)) ?? capabilities[0],
    [hoveredSlug, selectedSlug]
  );
  const activeIndex = capabilities.findIndex((c) => c.slug === activeCapability.slug);
  const activeColor = DOMAIN_ACCENTS[Math.max(0, activeIndex) % DOMAIN_ACCENTS.length];

  // Physical order groups clicked domain tools to the front (animated via GSAP Flip!)
  const orderedStack = useMemo(() => {
    if (showAllStack) return CORE_STACK;
    const matched = CORE_STACK.filter((t) => t.domains.includes(selectedSlug));
    const rest = CORE_STACK.filter((t) => !t.domains.includes(selectedSlug));
    return [...matched, ...rest];
  }, [selectedSlug, showAllStack]);

  const matchCount = useMemo(() => {
    if (!activeSlug) return CORE_STACK.length;
    return CORE_STACK.filter((t) => t.domains.includes(activeSlug)).length;
  }, [activeSlug]);

  const captureFlipState = () => {
    if (paused || !stackGridRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;
    ensureGsapPlugins();
    flipStateRef.current = Flip.getState(
      stackGridRef.current.querySelectorAll("[data-flip-tool]")
    );
  };

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state) return;
    flipStateRef.current = null;

    ensureGsapPlugins();
    Flip.from(state, {
      duration: 0.56,
      ease: "quantumOut",
      stagger: 0.01,
      simple: true,
    });
  }, [orderedStack]);

  // ScrambleText live readout whenever active focus switches (skip initial mount)
  const focusMountedRef = useRef(false);
  useEffect(() => {
    if (!focusMountedRef.current) {
      focusMountedRef.current = true;
      return;
    }
    const el = focusLabelRef.current;
    if (!el) return;
    const text = showAllStack
      ? "FULL PRODUCTION STACK"
      : `ACTIVE FOCUS · 0${activeIndex + 1}`;
    if (paused) {
      el.textContent = text;
      return;
    }

    ensureGsapPlugins();
    const tween = gsap.to(el, {
      duration: 0.52,
      scrambleText: {
        text,
        chars: "01AXZ/·",
        speed: 0.72,
      },
      ease: "none",
    });

    return () => {
      tween.kill();
    };
  }, [activeIndex, showAllStack, paused]);

  const handleSelectDomain = (slug: string) => {
    if (slug !== selectedSlug || showAllStack) {
      captureFlipState();
    }
    setShowAllStack(false);
    setSelectedSlug(slug);
  };

  const handleToggleAll = () => {
    captureFlipState();
    setShowAllStack((v) => !v);
  };

  return (
    <section id="section-skills" className="py-20 md:py-24 px-6 md:px-12 relative z-10">
      <SectionHeader
        index="06"
        eyebrow="Technical Focus & Stack"
        title="Architecture capabilities matrix."
        description="Six core engineering domains mapped directly to the production stack and verified metrics behind each system."
        action={
          <Link
            href="/specialization"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
          >
            <span>All Focus Areas</span>
            <span aria-hidden="true">→</span>
          </Link>
        }
      />

      {/* Unified Single-Screen 12-Col Aerospace Matrix Console */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* LEFT PANEL (5 cols): 6 Compact Interactive Focus Blades */}
        <ScrollReveal3D variant="split-left" className="lg:col-span-5">
          <div className="h-full rounded-3xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-[#080A12]/90 backdrop-blur-xl p-3 sm:p-4 surface-specular flex flex-col justify-between gap-2">
            {capabilities.map((cap, idx) => {
              const accent = DOMAIN_ACCENTS[idx % DOMAIN_ACCENTS.length];
              const isActive = !showAllStack && activeCapability.slug === cap.slug;
              const leadMetric = cap.metrics[0];

              return (
                <button
                  key={cap.slug}
                  type="button"
                  onMouseEnter={() => {
                    setHoveredSlug(cap.slug);
                  }}
                  onMouseLeave={() => setHoveredSlug(null)}
                  onClick={() => handleSelectDomain(cap.slug)}
                  aria-pressed={isActive}
                  className={`group relative w-full text-left px-4 py-3 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-3 ${
                    isActive
                      ? "bg-slate-950/[0.045] dark:bg-white/[0.07] border-cyan-500/50 shadow-sm"
                      : "bg-transparent border-transparent hover:bg-slate-900/[0.025] dark:hover:bg-white/[0.03] hover:border-slate-900/10 dark:hover:border-white/10"
                  }`}
                >
                  {/* Active Left Laser Bar */}
                  <span
                    className={`absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full transition-opacity ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />

                  <div className="min-w-0 flex-1 pl-1">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                      <span
                        className="w-1.5 h-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: accent }}
                      />
                      <span>0{idx + 1}</span>
                      {leadMetric && (
                        <span
                          className="font-semibold tabular-nums"
                          style={{ color: isActive ? accent : undefined }}
                        >
                          · {leadMetric.value}
                        </span>
                      )}
                    </div>

                    <div className="font-display text-sm sm:text-[15.5px] font-bold tracking-tight text-zinc-950 dark:text-white mt-0.5 truncate">
                      {cap.name}
                    </div>
                    <p className="text-[11.5px] text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                      {cap.summary}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 font-mono text-xs transition-transform ${
                      isActive
                        ? "text-cyan-600 dark:text-cyan-400 translate-x-0.5"
                        : "text-zinc-400 group-hover:translate-x-0.5"
                    }`}
                    aria-hidden="true"
                  >
                    →
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal3D>

        {/* RIGHT PANEL (7 cols): Live Synced Domain Dossier + GSAP Flip Illuminated Stack Matrix */}
        <ScrollReveal3D variant="split-right" className="lg:col-span-7">
          <div className="relative h-full rounded-3xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-[#080A12]/90 backdrop-blur-xl p-5 sm:p-7 surface-specular flex flex-col justify-between gap-5 overflow-hidden">
            <BlueprintCrosshairs />

            {/* Top Half: Live Active Domain Readout + Verified Metrics */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-900/[0.07] dark:border-white/[0.08]">
                <div>
                  <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                    <span
                      className="w-2 h-2 rounded-full animate-pulse"
                      style={{ backgroundColor: activeColor }}
                    />
                    <span ref={focusLabelRef} style={{ color: activeColor }}>
                      {showAllStack ? "FULL PRODUCTION STACK" : `ACTIVE FOCUS · 0${activeIndex + 1}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mt-1">
                    {showAllStack ? "All Production Domains" : activeCapability.name}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleToggleAll}
                    className={`px-3 py-1.5 rounded-full font-mono text-[11px] border transition-colors ${
                      showAllStack
                        ? "bg-cyan-500/15 border-cyan-500/50 text-cyan-700 dark:text-cyan-300 font-semibold"
                        : "border-slate-900/10 dark:border-white/15 text-zinc-600 dark:text-zinc-300 hover:border-cyan-500/50"
                    }`}
                  >
                    {showAllStack ? "Showing All" : "Show All"}
                  </button>
                  <Link
                    href={`/specialization/${activeCapability.slug}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-mono text-[11px] font-semibold hover:bg-cyan-600 dark:hover:bg-cyan-300 transition-colors"
                  >
                    <span>Open Guide</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={showAllStack ? "all" : activeCapability.slug}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  className="mt-4"
                >
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {showAllStack
                      ? "End-to-end production stack spanning AWS & GCP infrastructure, high-throughput Node.js & Python FastAPI backends, open-weight & Gemini AI pipelines, and zero-trust enterprise security."
                      : activeCapability.summary}
                  </p>

                  {/* 4 Compact Domain Verified Metrics */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {activeCapability.metrics.map((m) => (
                      <div
                        key={m.label}
                        className="px-3 py-2.5 rounded-xl bg-slate-900/[0.03] dark:bg-white/[0.035] border border-slate-900/[0.06] dark:border-white/[0.08]"
                      >
                        <div className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-white tabular-nums">
                          {m.value}
                        </div>
                        <div className="font-mono text-[9.5px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight line-clamp-2">
                          {m.label}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Bottom Half: Live GSAP-Flip Illuminated Production Stack (ALWAYS Visible Simultaneously!) */}
            <div className="pt-4 border-t border-slate-900/[0.07] dark:border-white/[0.08]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
                  Production Stack
                </span>
                <span
                  className="font-mono text-[11px] font-semibold tabular-nums"
                  style={{ color: activeColor }}
                >
                  {matchCount} / {CORE_STACK.length} highlighted
                </span>
              </div>

              <div ref={stackGridRef} className="flex flex-wrap gap-1.5 sm:gap-2">
                {orderedStack.map((tool) => {
                  const isMatch = !activeSlug || tool.domains.includes(activeSlug);
                  return (
                    <span
                      key={tool.name}
                      data-flip-tool={tool.name}
                      className={`px-2.5 py-1 rounded-full font-mono text-[11px] border transition-colors duration-200 will-change-transform ${
                        isMatch && activeSlug
                          ? "bg-cyan-500/15 border-cyan-500/55 text-cyan-800 dark:text-cyan-200 font-medium shadow-[0_0_14px_rgba(34,211,238,0.18)]"
                          : !isMatch
                          ? "bg-transparent border-slate-900/[0.08] dark:border-white/[0.09] text-zinc-600 dark:text-zinc-400"
                          : "bg-slate-900/[0.03] dark:bg-white/[0.045] border-slate-900/[0.08] dark:border-white/[0.09] text-zinc-700 dark:text-zinc-200"
                      }`}
                    >
                      {tool.name}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
