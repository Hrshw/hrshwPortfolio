"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

export type HeadlineEnergyMode = "idle" | "design" | "scale" | "systems";

function emitHeroEnergy(mode: HeadlineEnergyMode) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<HeadlineEnergyMode>("hero-typography-energy", { detail: mode })
  );
}

/**
 * Clean semantic Hero heading + separate interactive kinetic display line:
 *  - <h1> stays pure, immediately visible at opacity: 1 (zero SplitText mutation,
 *    zero decorative badge pollution, exact textContent:
 *    "Rahul Singh Shekhawat | Cloud & AI Systems Engineer").
 *  - "Designing scalable systems." lives visually right beneath <h1> as its own
 *    interactive display line with accessible button semantics and CSS pseudo-element
 *    ornaments (`data-badge` + `after:content-[attr(data-badge)]`).
 */
export default function InteractiveHeadline() {
  const reduced = useReducedMotion();
  const [designHover, setDesignHover] = useState(false);
  const [designWireframe, setDesignWireframe] = useState(false);

  const [scaleHover, setScaleHover] = useState(false);
  const [scaleRatio, setScaleRatio] = useState(0);
  const scaleRef = useRef<HTMLSpanElement>(null);

  const [systemsHover, setSystemsHover] = useState(false);

  const handleScaleMove = (e: React.MouseEvent<HTMLSpanElement>) => {
    if (reduced || !scaleRef.current) return;
    const rect = scaleRef.current.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    setScaleRatio(ratio);
  };

  const multiplierLabel = scaleHover
    ? scaleRatio > 0.88
      ? "∞ SCALE"
      : `${Math.round(10 + scaleRatio * 90)}×`
    : "10×";

  const scaleStretch = scaleHover && !reduced ? 1 + scaleRatio * 0.055 : 1;

  return (
    <div>
      {/* Pure, immediately visible semantic H1 (zero JS / font-split gating) */}
      <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.4rem] font-bold tracking-[-0.04em] leading-[1.08] text-zinc-950 dark:text-white">
        <span>Rahul Singh Shekhawat</span>
        <span className="sr-only"> | </span>
        <span className="mt-2.5 block font-mono text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-400">
          Cloud &amp; AI Systems Engineer
        </span>
      </h1>

      {/* Signature interactive display tagline (kept outside H1 for clean SEO/AEO/screen-reader extraction) */}
      <div
        aria-hidden={false}
        className="mt-8 flex flex-col items-start gap-y-2.5 font-display text-3xl sm:text-4xl xl:text-[3.15rem] font-bold tracking-[-0.04em] leading-[1.12] text-zinc-950 dark:text-white"
      >
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-5">
        {/* WORD 1: "Designing" — Accessible Figma / CAD Vector Selection Frame Button */}
        <button
          type="button"
          aria-pressed={designWireframe}
          aria-label="Toggle vector blueprint wireframe on Designing"
          onMouseEnter={() => {
            setDesignHover(true);
            emitHeroEnergy("design");
          }}
          onMouseLeave={() => {
            setDesignHover(false);
            emitHeroEnergy("idle");
          }}
          onClick={() => setDesignWireframe((v) => !v)}
          className="appearance-none bg-transparent border-0 text-left relative inline-block px-2 -mx-1.5 py-0.5 cursor-pointer select-none group/design focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-[4px]"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 rounded-[4px] border transition-colors duration-300 ${
              designHover || designWireframe
                ? "border-cyan-500 dark:border-cyan-400 bg-cyan-500/[0.06] dark:bg-cyan-400/[0.07] opacity-100"
                : "border-cyan-600/40 dark:border-cyan-400/35 bg-cyan-500/[0.02] opacity-70"
            }`}
          >
            <span className="absolute -top-[3.5px] -left-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -top-[3.5px] -right-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -bottom-[3.5px] -left-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />
            <span className="absolute -bottom-[3.5px] -right-[3.5px] w-[7px] h-[7px] bg-white dark:bg-[#08090E] border-[1.5px] border-cyan-600 dark:border-cyan-400 rounded-[1px]" />

            {(designHover || designWireframe) && (
              <span className="absolute inset-x-0 bottom-[20%] h-px border-b border-dashed border-cyan-500/40" />
            )}
          </span>

          {/* Decorative dimension badge rendered via CSS attr() so textContent stays clean */}
          <span
            aria-hidden="true"
            data-badge={designWireframe ? "VECTOR · OUTLINE" : "FRAME · UI/UX"}
            className={`pointer-events-none absolute -top-5 left-0 inline-flex items-center px-1.5 py-[2px] rounded text-[9px] font-mono tracking-normal leading-none transition-all duration-300 after:content-[attr(data-badge)] ${
              designHover || designWireframe
                ? "bg-cyan-600 dark:bg-cyan-400 text-white dark:text-zinc-950 font-semibold shadow-sm opacity-100"
                : "bg-slate-900/5 dark:bg-white/10 text-cyan-700 dark:text-cyan-300 opacity-85"
            }`}
          />

          {/* Decorative cursor badge */}
          <span
            aria-hidden="true"
            className="pointer-events-none hidden sm:inline-flex items-start gap-0.5 absolute -top-5 -right-2 transition-transform duration-300"
            style={{
              transform: designHover ? "translate(3px, -2px)" : "translate(0px, 0px)",
            }}
          >
            <svg
              className="w-3 h-3 text-cyan-600 dark:text-cyan-400 drop-shadow-sm"
              viewBox="0 0 16 16"
              fill="currentColor"
            >
              <path d="M2 1.5L13.5 7.2L8.4 8.8L6.6 13.8L2 1.5Z" />
            </svg>
            <span
              data-badge="Rahul"
              className="mt-1 px-1.5 py-[1.5px] rounded-sm bg-cyan-600 dark:bg-cyan-400 text-white dark:text-zinc-950 font-mono text-[8px] font-bold tracking-normal leading-none shadow-sm after:content-[attr(data-badge)]"
            />
          </span>

          <span
            className={`relative z-10 font-display font-bold tracking-[-0.04em] transition-all duration-300 ${
              designWireframe
                ? "text-transparent [-webkit-text-stroke:1.5px_#0891b2] dark:[-webkit-text-stroke:1.5px_#22d3ee]"
                : "text-zinc-800 dark:text-zinc-100 group-hover/design:text-zinc-950 dark:group-hover/design:text-white"
            }`}
          >
            Designing
          </span>
        </button>

        {/* WORD 2: "scalable" — Kinetic Scrub-Elastic Gradient Word */}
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
          initial={false}
          animate={{
            scaleX: scaleStretch,
          }}
          transition={{ type: "spring", stiffness: 280, damping: 24 }}
          style={{ transformOrigin: "left center" }}
          className="relative inline-block cursor-ew-resize select-none"
        >
          <span
            aria-hidden="true"
            data-badge={`↗ ${multiplierLabel}`}
            className={`pointer-events-none absolute -top-5 right-0 inline-flex items-center px-1.5 py-[2px] rounded font-mono text-[9px] tracking-normal leading-none transition-all duration-200 tabular-nums after:content-[attr(data-badge)] ${
              scaleHover
                ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm scale-105"
                : "bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 opacity-90"
            }`}
          />

          <span className="hero-liquid-text bg-clip-text text-transparent">
            scalable
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-slate-900/10 dark:bg-white/10 overflow-hidden"
          >
            <motion.span
              initial={false}
              animate={{
                scaleX: scaleHover ? 0.25 + scaleRatio * 0.75 : 0.35,
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
              style={{ transformOrigin: "left" }}
              className="block h-full w-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400"
            />
          </span>
        </motion.span>
        </div>

        {/* WORD 3: "systems." — Live Micro-Circuit Architecture + Pulse Dot */}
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

          <span className="relative inline-flex items-center justify-center ml-0.5">
            <span className="text-emerald-600 dark:text-emerald-400">.</span>
            {!reduced && (
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-[0.16em] w-2.5 h-2.5 rounded-full bg-emerald-400/60 ${
                  systemsHover ? "animate-ping" : "animate-pulse"
                }`}
              />
            )}
          </span>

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
      </div>
    </div>
  );
}
