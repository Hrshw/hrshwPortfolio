"use client";

import React, { useEffect, useRef } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { universeScrollState, useUniverseMotionPaused } from "@/lib/universe-motion";

const TOP_ITEMS = [
  { label: "37 / 37 OWASP FINDINGS FIXED", accent: "text-cyan-600 dark:text-cyan-400" },
  { label: "QWEN 2.5 7B · $0.0006 / DOC", accent: "text-violet-600 dark:text-violet-400" },
  { label: "2M+ LLM TRACES / MONTH", accent: "text-emerald-600 dark:text-emerald-400" },
  { label: "AWS KMS AES-256-GCM ENVELOPE", accent: "text-sky-600 dark:text-sky-400" },
  { label: "35% AVG AWS SPEND REDUCTION", accent: "text-amber-600 dark:text-amber-400" },
  { label: "151 / 151 JEST SECURITY TESTS", accent: "text-cyan-600 dark:text-cyan-400" },
];

const BOTTOM_ITEMS = [
  { label: "EVENT-DRIVEN AWS SERVERLESS" },
  { label: "NODE.JS · TYPESCRIPT · FASTAPI" },
  { label: "MONGODB ATLAS VECTOR RAG" },
  { label: "ECS FARGATE + BULLMQ + REDIS" },
  { label: "NEXT.JS 16 · REACT 19 · DRIZZLE" },
  { label: "SAML 2.0 / OIDC SSO · ZERO-TRUST" },
];

/**
 * Full-bleed dual-row kinetic telemetry marquee driven by GSAP `gsap.ticker`
 * and `universeScrollState.velocity`. Scrolling fast accelerates the ribbons;
 * scrolling upward smoothly reverses direction for a studio editorial pacing break.
 */
export default function VelocityTelemetryMarquee() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const topTrackRef = useRef<HTMLDivElement>(null);
  const bottomTrackRef = useRef<HTMLDivElement>(null);
  const hoveredRef = useRef(false);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const topEl = topTrackRef.current;
    const bottomEl = bottomTrackRef.current;
    if (!topEl || !bottomEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      gsap.set([topEl, bottomEl], { xPercent: 0 });
      return;
    }

    ensureGsapPlugins();

    let xTop = 0;
    let xBottom = -50;
    let smoothBoost = 1;
    let smoothDir = 1;

    const wrapPct = gsap.utils.wrap(-50, 0);

    const tick = (_time: number, deltaTime: number) => {
      const dt = Math.min(0.05, deltaTime / 1000);
      const rawVel = universeScrollState.velocity;

      // Update direction when user scrolls decisively; keep gentle cruise otherwise
      if (Math.abs(rawVel) > 1.2) {
        const targetDir = rawVel > 0 ? 1 : -1;
        smoothDir += (targetDir - smoothDir) * Math.min(1, dt * 8);
      }

      const targetBoost = hoveredRef.current
        ? 0.25
        : 1 + Math.min(4.2, Math.abs(rawVel) * 0.085);
      smoothBoost += (targetBoost - smoothBoost) * Math.min(1, dt * 6);

      // Move smoothly in percentage of half-track (duplicated content => seamless -50%..0% loop)
      const baseSpeed = 2.6; // % per second
      xTop = wrapPct(xTop - baseSpeed * smoothBoost * smoothDir * dt);
      xBottom = wrapPct(xBottom + baseSpeed * 0.85 * smoothBoost * smoothDir * dt);

      gsap.set(topEl, { xPercent: xTop });
      gsap.set(bottomEl, { xPercent: xBottom });
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [paused]);

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      aria-label="Production Engineering Proof Highlights"
      className="relative z-10 w-full py-7 sm:py-9 overflow-hidden border-y border-slate-900/[0.08] dark:border-white/[0.08] bg-white/55 dark:bg-[#070910]/65 backdrop-blur-md select-none"
    >
      {/* Edge fade masks */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-gradient-to-r from-[var(--surface-canvas)] to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-gradient-to-l from-[var(--surface-canvas)] to-transparent"
        aria-hidden="true"
      />

      {/* Row 1: Primary Impact Telemetry */}
      <div className="overflow-hidden">
        <div ref={topTrackRef} className="flex w-max will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 sm:gap-9 pr-6 sm:pr-9 shrink-0">
              {TOP_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item.label}`}
                  className="inline-flex items-center gap-6 sm:gap-9 whitespace-nowrap"
                >
                  <span className={`font-display text-sm sm:text-base font-bold tracking-[0.06em] ${item.accent}`}>
                    {item.label}
                  </span>
                  <span className="font-mono text-xs text-zinc-400 dark:text-zinc-600" aria-hidden="true">
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Opposite-Direction Architecture Stack */}
      <div className="overflow-hidden mt-2.5">
        <div ref={bottomTrackRef} className="flex w-max will-change-transform">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 sm:gap-8 pr-6 sm:pr-8 shrink-0">
              {BOTTOM_ITEMS.map((item) => (
                <span
                  key={`${dup}-${item.label}`}
                  className="inline-flex items-center gap-6 sm:gap-8 whitespace-nowrap"
                >
                  <span className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
                    {item.label}
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-500/50" aria-hidden="true" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
