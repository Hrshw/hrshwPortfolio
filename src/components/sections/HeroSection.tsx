"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { ensureGsapPlugins, gsap, gsapScrollTo } from "@/lib/gsap-plugins";
import { track } from "@vercel/analytics";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import Magnetic from "@/components/ui/MagneticButton";
import InteractiveHeadline from "@/components/hero/InteractiveHeadline";
import HoloPortraitStage from "@/components/3d/HoloPortraitStage";
import {
  detectWebGLQuality,
  onFirstScrollInteraction,
  universeScrollState,
  useUniverseMotionPaused,
} from "@/lib/universe-motion";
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
  { value: "4+", target: 4, suffix: "+", decimals: 0, label: "Production SaaS" },
  { value: "35%", target: 35, suffix: "%", decimals: 0, label: "Staging AWS Cut" },
  { value: "10M+", target: 10, suffix: "M+", decimals: 0, label: "Traces Processed" },
  { value: "99.9%", target: 99.9, suffix: "%", decimals: 1, label: "Check Success" },
];

const HERO_SYSTEMS: {
  key: HeroSystemKey;
  name: string;
  formation: string;
  metric: string;
  summary: string;
  insightHref: string;
  accentDot: string;
  accentHex: string;
  secondaryHex: string;
}[] = [
    {
      key: "observyze",
      name: "Observyze",
      formation: "NEURAL TRACE LATTICE",
      metric: "Early access · 2M+ traces/mo",
      summary: "AI observability with in-memory SDK redaction of configured PII fields & hybrid evals.",
      insightHref: "/insights/observyze-llm-pipeline-audit",
      accentDot: "bg-cyan-400",
      accentHex: "#22d3ee",
      secondaryHex: "#a78bfa",
    },
    {
      key: "pulseguard",
      name: "PulseGuard",
      formation: "GLOBAL MERIDIAN RADAR",
      metric: "500+ endpoints · 99.9% checks",
      summary: "Event-driven ECS Fargate + BullMQ monitoring with Z-score anomaly filtering.",
      insightHref: "/insights/pulseguard-realtime-monitoring-anomalies",
      accentDot: "bg-emerald-400",
      accentHex: "#38bdf8",
      secondaryHex: "#10b981",
    },
    {
      key: "subtrackhub",
      name: "SubTrackHub",
      formation: "MULTI-CLOUD STRATUM",
      metric: "35% staging pilot cut",
      summary: "Multi-cloud billing telemetry paired with Gemini FinOps optimization plans.",
      insightHref: "/insights/subtrackhub-cloud-cost-optimization",
      accentDot: "bg-violet-400",
      accentHex: "#a78bfa",
      secondaryHex: "#22d3ee",
    },
    {
      key: "env-secret-lock",
      name: "env-secret-lock",
      formation: "CIPHER HELIX SHIELD",
      metric: "AES-256-GCM · 5+ eng teams",
      summary: "Client-side encrypted local secret manager CLI with Git pre-commit leak protection.",
      insightHref: "/insights/env-secret-lock-cryptography",
      accentDot: "bg-amber-400",
      accentHex: "#f59e0b",
      secondaryHex: "#22d3ee",
    },
  ];

function HeroCorePreview({
  primaryHex,
  secondaryHex,
  formation,
  showTapButton,
  onEnable3D,
}: {
  primaryHex: string;
  secondaryHex: string;
  formation: string;
  showTapButton?: boolean;
  onEnable3D?: () => void;
}) {
  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden p-6">
      <div
        className="w-56 h-56 rounded-full blur-3xl opacity-35"
        style={{
          background: `radial-gradient(circle, ${primaryHex}, ${secondaryHex}, transparent 72%)`,
        }}
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 280 280"
        className="absolute w-64 h-64 sm:w-72 sm:h-72 opacity-85"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="140"
          cy="140"
          r="116"
          stroke={primaryHex}
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeDasharray="10 10 2 10"
        />
        <ellipse
          cx="140"
          cy="140"
          rx="102"
          ry="46"
          transform="rotate(-24 140 140)"
          stroke={secondaryHex}
          strokeOpacity="0.55"
          strokeWidth="1.25"
        />
        <ellipse
          cx="140"
          cy="140"
          rx="94"
          ry="40"
          transform="rotate(28 140 140)"
          stroke={primaryHex}
          strokeOpacity="0.5"
          strokeWidth="1.15"
        />
        <circle
          cx="140"
          cy="140"
          r="56"
          fill={`url(#heroPreviewCore-${formation.replace(/\s+/g, "")})`}
          stroke={primaryHex}
          strokeOpacity="0.65"
          strokeWidth="1"
        />
        <circle cx="222" cy="96" r="3.5" fill={primaryHex} />
        <circle cx="66" cy="184" r="3" fill={secondaryHex} />
        <defs>
          <radialGradient
            id={`heroPreviewCore-${formation.replace(/\s+/g, "")}`}
            cx="38%"
            cy="34%"
            r="68%"
          >
            <stop offset="0%" stopColor={primaryHex} stopOpacity="0.85" />
            <stop offset="55%" stopColor={secondaryHex} stopOpacity="0.45" />
            <stop offset="100%" stopColor="#090d16" stopOpacity="0.9" />
          </radialGradient>
        </defs>
      </svg>

      {showTapButton && onEnable3D && (
        <button
          type="button"
          onClick={onEnable3D}
          className="absolute bottom-3 right-3 px-3.5 py-1.5 rounded-full bg-zinc-950/90 dark:bg-white/95 text-white dark:text-zinc-950 font-mono text-[11px] font-semibold shadow-lg border border-cyan-500/40 hover:scale-[1.03] transition-transform"
        >
          Tap for Live 3D
        </button>
      )}
    </div>
  );
}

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
  const [stageView, setStageView] = useState<"portrait" | "singularity">("singularity");
  const [core3DActive, setCore3DActive] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(true);
  const [canUseWebGL, setCanUseWebGL] = useState(false);
  const paused = useUniverseMotionPaused();

  const outerRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const leftColRef = useRef<HTMLDivElement>(null);
  const rightColRef = useRef<HTMLDivElement>(null);
  const scrollCueRef = useRef<HTMLDivElement>(null);
  const eyebrowTextRef = useRef<HTMLSpanElement>(null);
  const stageBadgeRef = useRef<HTMLSpanElement>(null);

  const currentSys = HERO_SYSTEMS.find((s) => s.key === activeSystem) ?? HERO_SYSTEMS[0];
  const eyebrowText = cleanEyebrow(eyebrow);

  // Defer WebGL 3D Core on initial paint:
  //  - Desktop hardware GPUs auto-upgrade on first interaction or idle after window.load
  //  - Mobile stays on lightweight HeroCorePreview until the user taps "Tap for Live 3D"
  useEffect(() => {
    if (heading) return;

    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const quality = detectWebGLQuality();

    const syncId = window.setTimeout(() => {
      setIsMobileViewport(!desktop);
      setCanUseWebGL(quality !== "fallback");
    }, 0);

    if (!desktop || !finePointer || reduced || paused || quality === "fallback") {
      return () => window.clearTimeout(syncId);
    }

    let mounted = false;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const activate = () => {
      if (mounted) return;
      mounted = true;
      cleanup();
      setCore3DActive(true);
    };

    const evts: (keyof WindowEventMap)[] = ["pointermove", "wheel", "scroll", "keydown"];
    const cleanup = () => evts.forEach((e) => window.removeEventListener(e, activate));
    evts.forEach((e) => window.addEventListener(e, activate, { passive: true, once: true }));

    const scheduleIdle = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
        cancelIdleCallback?: (id: number) => void;
      };
      if (win.requestIdleCallback) {
        idleId = win.requestIdleCallback(activate, { timeout: 1800 });
      } else {
        timeoutId = window.setTimeout(activate, 1400);
      }
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return () => {
      window.clearTimeout(syncId);
      cleanup();
      window.removeEventListener("load", scheduleIdle);
      const win = window as Window & { cancelIdleCallback?: (id: number) => void };
      if (idleId !== undefined && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, [heading, paused]);

  // Scramble-decode the right-stage telemetry chip when switching 3D Portrait / 3D Core / System
  const stageBadgeMountedRef = useRef(false);
  useEffect(() => {
    if (!stageBadgeMountedRef.current) {
      stageBadgeMountedRef.current = true;
      return;
    }
    if (heading || paused) return;
    const badge = stageBadgeRef.current;
    if (!badge) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const label = stageView === "portrait" ? "HOLO PORTRAIT · 2K" : currentSys.formation;
    if (prefersReduced) {
      badge.textContent = label;
      return;
    }

    ensureGsapPlugins();
    const tween = gsap.to(badge, {
      duration: 0.62,
      scrambleText: {
        text: label,
        chars: "01AXZ/·",
        speed: 0.7,
      },
      ease: "none",
    });

    return () => {
      tween.kill();
    };
  }, [heading, paused, stageView, currentSys.formation]);

  // pedagogiaparma.it-inspired Sticky Hero Assembly & Portal Dive Transition
  // Uses native CSS sticky pinning on desktop (zero .pin-spacer DOM wrap -> 0.000 CLS)
  // and schedules ScrollTrigger registration inside requestIdleCallback for smooth hydration.
  useEffect(() => {
    if (heading) return;

    const outer = outerRef.current;
    const stage = pinStageRef.current;
    const left = leftColRef.current;
    const right = rightColRef.current;
    const card = heroCardRef.current;
    const cue = scrollCueRef.current;
    if (!outer || !stage || !left || !right || !card) return;

    if (paused) {
      universeScrollState.heroPortalProgress = 0;
      gsap.set([left, right, card], { clearProps: "all" });
      return;
    }

    universeScrollState.heroPortalProgress = 0;

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const setup = () => {
      if (cancelled || !outerRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        mm.add("(min-width: 1024px)", () => {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: outer,
              start: "top top",
              end: "bottom bottom",
              scrub: 0.5,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                universeScrollState.heroPortalProgress = self.progress;
              },
            },
          });

          tl.to(
            left,
            {
              y: -34,
              opacity: 0.08,
              scale: 0.97,
              ease: "power2.inOut",
              duration: 0.48,
            },
            0.42
          );

          tl.to(
            card,
            {
              scale: 1.035,
              opacity: 0.0,
              ease: "power2.in",
              duration: 0.24,
            },
            0.76
          );

          if (cue) {
            tl.to(
              cue,
              {
                opacity: 0,
                y: 12,
                duration: 0.28,
                ease: "power1.out",
              },
              0.22
            );
          }
        });

        // Mobile & tablet (< 1024px): smooth unpinned scroll-scrubbed shard lock + 3D portal parallax
        mm.add("(max-width: 1023px)", () => {
          gsap.set(card, { transformPerspective: 1100 });

          gsap.to(card, {
            scale: 0.965,
            y: -14,
            rotateX: 2.5,
            ease: "none",
            scrollTrigger: {
              trigger: outer,
              start: "top top",
              end: "bottom 28%",
              scrub: 0.45,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                universeScrollState.heroPortalProgress = self.progress;
              },
            },
          });
        });
      }, outer);
    };

    const unsubscribe = onFirstScrollInteraction(setup);

    return () => {
      cancelled = true;
      unsubscribe();
      universeScrollState.heroPortalProgress = 0;
      ctx?.revert();
    };
  }, [heading, paused]);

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

  // Flagship Homepage Sticky 100vh Observatory Hero (100% Original Live Copy, Zero CLS)
  return (
    <section
      ref={outerRef}
      id="section-hero"
      className={`relative z-10 overflow-x-clip ${paused ? "" : "lg:h-[215vh]"}`}
    >
      <div
        ref={pinStageRef}
        className="w-full lg:sticky lg:top-0 lg:min-h-screen flex flex-col pt-[76px] lg:pt-[96px] pb-5 px-6 md:px-12"
      >
        <div
          ref={heroCardRef}
          className="w-full relative border border-slate-900/10 dark:border-white/10 rounded-[2rem] bg-white/90 dark:bg-[#08090E]/90 backdrop-blur-xl surface-specular overflow-hidden will-change-transform"
        >
          <BlueprintCrosshairs />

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
            {/* LEFT COLUMN (7 cols): Exact Original Live Copy */}
            <div
              ref={leftColRef}
              className="lg:col-span-7 p-6 sm:p-8 lg:p-9 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-900/[0.08] dark:border-white/[0.08] will-change-transform"
            >
              <div>
                <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-slate-900/[0.1] dark:border-white/[0.1] bg-slate-900/[0.03] dark:bg-white/[0.04] mb-5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                  <span
                    ref={eyebrowTextRef}
                    className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-200"
                  >
                    {eyebrowText}
                  </span>
                </div>

                <InteractiveHeadline />

                <p
                  id="hero-intro"
                  className="mt-5 text-sm sm:text-base lg:text-[16.5px] text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-2xl"
                >
                  {customTagline ||
                    "I’m a software engineer based in Mumbai building event-driven AWS infrastructure and high-throughput Node.js backends at Envint Services LLP. I also built Observyze to help developers trace AI agents, redact sensitive prompt fields in memory, and investigate failed LLM calls."}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <a
                      href="#section-enterprise"
                      onClick={(e) => {
                        e.preventDefault();
                        gsapScrollTo("#section-enterprise", { offsetY: 0, duration: 1.1 });
                      }}
                      className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-semibold tracking-tight hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-lg shadow-slate-900/15 dark:shadow-white/5"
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
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-slate-900/15 dark:border-white/15 bg-white dark:bg-white/[0.04] text-zinc-900 dark:text-zinc-200 text-sm font-medium hover:border-cyan-600/60 dark:hover:border-cyan-400/50 hover:text-cyan-700 dark:hover:text-white transition-all"
                    >
                      <span>Engineering Writing</span>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </Link>
                  </Magnetic>

                  <a
                    href="/resume.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => track("cta_click", { cta: "download_resume", location: "hero" })}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full text-sm font-mono text-zinc-700 dark:text-zinc-300 hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    <span>Resume.pdf</span>
                  </a>
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-slate-900/[0.08] dark:border-white/[0.08] grid grid-cols-2 sm:grid-cols-4 gap-4">
                {STATS.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-mono text-zinc-600 dark:text-zinc-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN (5 cols): 2K HD 3D Portrait Portal + 3D Quantum Core Switcher */}
            <div
              ref={rightColRef}
              className="lg:col-span-5 relative flex flex-col justify-between min-h-[420px] lg:min-h-[460px] bg-[radial-gradient(ellipse_at_center,#e4ebf5_0%,#edf2f8_62%,#e2e8f0_100%)] dark:bg-[radial-gradient(ellipse_at_center,#0b101d_0%,#06070c_70%,#040508_100%)]"
            >
              <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-3.5">
                <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/90 dark:bg-black/65 backdrop-blur-md border border-slate-900/[0.1] dark:border-white/[0.1] font-mono text-[10px] tracking-widest uppercase text-zinc-800 dark:text-zinc-200 shadow-sm pointer-events-none">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentSys.accentDot}`} />
                  <span ref={stageBadgeRef} className="truncate max-w-[150px]">
                    {stageView === "portrait" ? "HOLO PORTRAIT · 2K" : currentSys.formation}
                  </span>
                </div>

                <div className="inline-flex items-center p-0.5 rounded-full bg-white/90 dark:bg-black/70 backdrop-blur-md border border-slate-900/10 dark:border-white/15 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => setStageView("singularity")}
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${stageView === "singularity"
                        ? "bg-zinc-950 dark:bg-cyan-400 text-white dark:text-zinc-950 font-semibold"
                        : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                  >
                    3D Core
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageView("portrait")}
                    className={`px-2.5 py-0.5 rounded-full transition-colors ${stageView === "portrait"
                        ? "bg-zinc-950 dark:bg-cyan-400 text-white dark:text-zinc-950 font-semibold"
                        : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                      }`}
                  >
                    3D Portrait
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-[290px] sm:min-h-[320px] relative overflow-hidden">
                {stageView === "portrait" ? (
                  <HoloPortraitStage />
                ) : core3DActive ? (
                  <div className="absolute inset-0 overflow-hidden">
                    <HeroSculptureCanvas activeSystem={activeSystem} />
                  </div>
                ) : (
                  <HeroCorePreview
                    primaryHex={currentSys.accentHex}
                    secondaryHex={currentSys.secondaryHex}
                    formation={currentSys.formation}
                    showTapButton={isMobileViewport && canUseWebGL}
                    onEnable3D={() => setCore3DActive(true)}
                  />
                )}
              </div>

              <div className="relative z-20 p-3.5 sm:p-4 border-t border-slate-900/10 dark:border-white/10 bg-white/95 dark:bg-[#090A10]/95 backdrop-blur-xl">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {HERO_SYSTEMS.map((sys) => {
                    const active = sys.key === activeSystem;
                    return (
                      <button
                        key={sys.key}
                        type="button"
                        onClick={() => {
                          setActiveSystem(sys.key);
                          setStageView("singularity");
                        }}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono transition-all ${active && stageView === "singularity"
                            ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold shadow-sm"
                            : "bg-slate-900/[0.06] dark:bg-white/[0.06] text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                          }`}
                      >
                        {sys.name}
                      </button>
                    );
                  })}
                </div>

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

        {/* Subtle minimal scroll indicator */}
        {!paused && (
          <div
            ref={scrollCueRef}
            aria-hidden="true"
            className="hidden lg:flex items-center justify-center mt-3.5"
          >
            <span className="w-4 h-6 rounded-full border border-slate-900/20 dark:border-white/20 flex items-start justify-center p-1">
              <span className="w-1 h-1.5 rounded-full bg-cyan-500 animate-bounce" />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
