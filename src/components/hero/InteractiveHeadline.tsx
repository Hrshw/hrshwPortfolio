"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ensureGsapPlugins, gsap, SplitText } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

export type HeadlineEnergyMode = "idle" | "design" | "scale" | "systems";

function emitHeroEnergy(mode: HeadlineEnergyMode) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<HeadlineEnergyMode>("hero-typography-energy", { detail: mode })
  );
}

/**
 * Signature interactive display treatment for "Designing scalable systems.":
 *  - "Designing" -> Precision Figma/CAD vector selection frame with corner handles,
 *                   live dimension tag, designer cursor cue, and hover blueprint-outline toggle.
 *  - "scalable"  -> Cursor-scrubbed kinetic scale & liquid-chrome shimmer with live 1x->100x badge.
 *  - "systems."  -> Connected SVG micro-circuit pulse feeding a live glowing telemetry period.
 *
 * Keeps the semantic <h1> 100% pure for SEO, AEO, and screen readers (all ornaments aria-hidden).
 */
export default function InteractiveHeadline() {
  const reduced = useReducedMotion();
  const paused = useUniverseMotionPaused();
  const nameRef = useRef<HTMLSpanElement>(null);
  const [designHover, setDesignHover] = useState(false);
  const [designWireframe, setDesignWireframe] = useState(false);

  const [scaleHover, setScaleHover] = useState(false);
  const [scaleRatio, setScaleRatio] = useState(0); // 0..1 cursor scrub across "scalable"
  const scaleRef = useRef<HTMLSpanElement>(null);

  const [systemsHover, setSystemsHover] = useState(false);

  useEffect(() => {
    const el = nameRef.current;
    if (!el || reduced || paused) return;

    ensureGsapPlugins();

    let cancelled = false;
    let split: SplitText | null = null;
    let ctx: gsap.Context | null = null;

    const run = () => {
      if (cancelled || !nameRef.current) return;
      ctx = gsap.context(() => {
        split = SplitText.create(el, {
          type: "chars,words",
          mask: "lines",
          aria: "auto",
        });

        gsap.from(split.chars, {
          yPercent: 115,
          rotateX: -28,
          opacity: 0,
          duration: 0.72,
          stagger: 0.02,
          ease: "quantumOut",
          transformOrigin: "50% 100%",
        });
      }, el);
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(run);
    } else {
      run();
    }

    return () => {
      cancelled = true;
      split?.revert();
      ctx?.revert();
    };
  }, [reduced, paused]);

  const handleScaleMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduced || !scaleRef.current) return;
    const rect = scaleRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    setScaleRatio(ratio);
  };

  // Multiplier readout: 10x at rest -> scrubs smoothly from 10x to 100x on hover
  const multiplierLabel = scaleHover
    ? scaleRatio > 0.88
      ? "∞ SCALE"
      : `${Math.round(10 + scaleRatio * 90)}×`
    : "10×";

  const scaleStretch = scaleHover && !reduced ? 1 + scaleRatio * 0.055 : 1;
  const trackingBoost = scaleHover && !reduced ? `${-0.04 + scaleRatio * 0.035}em` : "-0.04em";

  return (
    <motion.h1
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="font-display text-4xl sm:text-5xl xl:text-[3.55rem] font-bold tracking-[-0.04em] leading-[1.12] text-zinc-950 dark:text-white"
    >
      <span ref={nameRef} className="block" style={{ perspective: "900px" }}>
        Rahul Singh Shekhawat.
      </span>

      <span className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-6">
        {/* ================================================================
            WORD 1: "Designing" — Live Figma / CAD Vector Selection Frame
           ================================================================ */}
        <span
          onMouseEnter={() => {
            setDesignHover(true);
            emitHeroEnergy("design");
          }}
          onMouseLeave={() => {
            setDesignHover(false);
            emitHeroEnergy("idle");
          }}
          onClick={() => setDesignWireframe((v) => !v)}
          title="Click to toggle vector blueprint wireframe"
          className="relative inline-block px-2 -mx-1.5 py-0.5 cursor-pointer select-none group/design"
        >
          {/* Crisp 1px Vector Selection Bounding Box */}
          <motion.span
            aria-hidden="true"
            initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{
              opacity: designHover || designWireframe ? 1 : 0.65,
              scale: 1,
            }}
            transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute inset-0 rounded-[4px] border transition-colors duration-300 ${
              designHover || designWireframe
                ? "border-cyan-500 dark:border-cyan-400 bg-cyan-500/[0.06] dark:bg-cyan-400/[0.07]"
                : "border-cyan-600/40 dark:border-cyan-400/35 bg-cyan-500/[0.02]"
            }`}
          >
            {/* 4 Precision Square Vector Resize Handles */}
            <span className="absolute -top-[3.5px] -left-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -top-[3.5px] -right-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -bottom-[3.5px] -left-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -bottom-[3.5px] -right-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />

            {/* Subtle horizontal baseline guide visible on hover/wireframe */}
            {(designHover || designWireframe) && (
              <span className="absolute inset-x-0 bottom-[20%] h-px border-b border-dashed border-cyan-500/40" />
            )}
          </motion.span>

          {/* Floating Figma Dimension Pill above the frame */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-5 left-0 inline-flex items-center gap-1 px-1.5 py-[2px] rounded text-[9px] font-mono tracking-normal leading-none transition-all duration-300 ${
              designHover || designWireframe
                ? "bg-cyan-600 dark:bg-cyan-400 text-white dark:text-zinc-950 font-semibold shadow-sm translate-y-0 opacity-100"
                : "bg-slate-900/5 dark:bg-white/10 text-cyan-700 dark:text-cyan-300 opacity-80"
            }`}
          >
            {designWireframe ? "VECTOR · OUTLINE" : "FRAME · UI/UX"}
          </span>

          {/* Miniature Animated Designer Cursor Badge on top-right */}
          <motion.span
            aria-hidden="true"
            initial={reduced ? { opacity: 1 } : { opacity: 0, x: 14, y: 10 }}
            animate={{
              opacity: designHover ? 1 : 0.85,
              x: designHover ? 3 : 0,
              y: designHover ? -2 : 0,
            }}
            transition={{ duration: 0.45, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none hidden sm:inline-flex items-start gap-0.5 absolute -top-5 -right-2"
          >
            <svg
              className="w-3 h-3 text-cyan-600 dark:text-cyan-400 drop-shadow-sm"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M2 1.5L13.5 7.2L8.4 8.8L6.6 13.8L2 1.5Z" />
            </svg>
            <span className="mt-1 px-1.5 py-[1.5px] rounded-sm bg-cyan-600 dark:bg-cyan-400 text-white dark:text-zinc-950 font-mono text-[8px] font-bold tracking-normal leading-none shadow-sm">
              Rahul
            </span>
          </motion.span>

          {/* The Word "Designing" — switches cleanly to crisp CAD outline stroke on click/toggle */}
          <span
            className={`relative z-10 transition-all duration-300 ${
              designWireframe
                ? "text-transparent [-webkit-text-stroke:1.5px_#0891b2] dark:[-webkit-text-stroke:1.5px_#22d3ee]"
                : "text-zinc-800 dark:text-zinc-100 group-hover/design:text-zinc-950 dark:group-hover/design:text-white"
            }`}
          >
            Designing
          </span>
        </span>

        {/* ================================================================
            WORD 2: "scalable" — Kinetic Scrub-Elastic Liquid Chrome Word
           ================================================================ */}
        <motion.span
          ref={scaleRef}
          onMouseEnter={() => {
            setScaleHover(true);
            emitHeroEnergy("scale");
          }}
          onMouseMove={handleScaleMove}
          onMouseLeave={() => {
            setScaleHover(false);
            setScaleRatio(0);
            emitHeroEnergy("idle");
          }}
          animate={{
            scaleX: scaleStretch,
            letterSpacing: trackingBoost,
          }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          style={{ transformOrigin: "left center" }}
          className="relative inline-block cursor-ew-resize select-none"
          title="Move cursor across to scale"
        >
          {/* Floating Live Scale Multiplier Telemetry Pill */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute -top-5 right-0 inline-flex items-center gap-1 px-1.5 py-[2px] rounded font-mono text-[9px] tracking-normal leading-none transition-all duration-200 tabular-nums ${
              scaleHover
                ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm scale-105"
                : "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 opacity-85"
            }`}
          >
            <span>↗</span>
            <span>{multiplierLabel}</span>
          </span>

          {/* Liquid-Chrome Animated Shimmer Text */}
          <span className="hero-liquid-text bg-clip-text text-transparent">
            scalable
          </span>

          {/* Elastic scale bar beneath word */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden"
          >
            <motion.span
              animate={{
                scaleX: scaleHover ? 0.25 + scaleRatio * 0.75 : 0.35,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              style={{ transformOrigin: "left" }}
              className="block h-full w-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400"
            />
          </span>
        </motion.span>

        {/* ================================================================
            WORD 3: "systems." — Live Micro-Circuit Architecture + Pulse Dot
           ================================================================ */}
        <span
          onMouseEnter={() => {
            setSystemsHover(true);
            emitHeroEnergy("systems");
          }}
          onMouseLeave={() => {
            setSystemsHover(false);
            emitHeroEnergy("idle");
          }}
          className="relative inline-flex items-baseline cursor-default select-none pb-2"
        >
          <span className="bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 dark:from-sky-300 dark:via-cyan-300 dark:to-emerald-400 bg-clip-text text-transparent">
            systems
          </span>

          {/* Terminal Period acts as a Live Heartbeat Status Node */}
          <span className="relative inline-flex items-center justify-center ml-0.5">
            <span className="text-emerald-500 dark:text-emerald-400">.</span>
            {!reduced && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-[0.16em] w-2.5 h-2.5 rounded-full bg-emerald-400/60 ${
                  systemsHover ? "animate-ping" : "animate-pulse"
                }`}
              />
            )}
          </span>

          {/* Precision Animated SVG Micro-Circuit Bus under "systems." */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 12"
            fill="none"
            className="pointer-events-none absolute left-0 right-0 -bottom-0.5 w-full h-3 overflow-visible"
          >
            <line
              x1="4"
              y1="6"
              x2="174"
              y2="6"
              stroke="currentColor"
              className="text-cyan-600/25 dark:text-cyan-400/25"
              strokeWidth="1.25"
            />
            <line
              x1="4"
              y1="6"
              x2="174"
              y2="6"
              stroke="url(#sysBusGrad)"
              strokeWidth="1.75"
              strokeDasharray="10 18"
              className={systemsHover ? "animate-beam-flow-fast" : "animate-beam-flow"}
            />
            <circle cx="4" cy="6" r="2.5" className="fill-cyan-500 dark:fill-cyan-400" />
            <circle cx="88" cy="6" r="2.5" className="fill-sky-500 dark:fill-sky-400" />
            <circle cx="174" cy="6" r="2.8" className="fill-emerald-500 dark:fill-emerald-400" />
            <defs>
              <linearGradient id="sysBusGrad" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                <stop stopColor="#22d3ee" />
                <stop offset="0.55" stopColor="#38bdf8" />
                <stop offset="1" stopColor="#10b981" />
              </linearGradient>
            </defs>
          </svg>
        </span>
      </span>
    </motion.h1>
  );
}
