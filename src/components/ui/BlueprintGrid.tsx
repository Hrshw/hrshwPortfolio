"use client";

import React, { useEffect, useId, useRef } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

interface BlueprintCrosshairsProps {
  className?: string;
}

/**
 * Vercel-inspired subtle + corner intersection marks for architectural framing.
 */
export function BlueprintCrosshairs({ className = "" }: BlueprintCrosshairsProps) {
  const mark =
    "pointer-events-none select-none absolute text-zinc-400/50 dark:text-zinc-600/70 font-mono text-[11px] leading-none z-20";
  return (
    <div aria-hidden="true" className={className}>
      <span className={`${mark} -top-1.5 -left-1.5`}>+</span>
      <span className={`${mark} -top-1.5 -right-1.5`}>+</span>
      <span className={`${mark} -bottom-1.5 -left-1.5`}>+</span>
      <span className={`${mark} -bottom-1.5 -right-1.5`}>+</span>
    </div>
  );
}

/**
 * GSAP DrawSVGPlugin laser-drawn blueprint horizon divider.
 * Traces a glowing gradient vector beam cleanly across the viewport on scroll.
 */
export function BlueprintDivider() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<SVGLineElement>(null);
  const leftMarkRef = useRef<HTMLSpanElement>(null);
  const rightMarkRef = useRef<HTMLSpanElement>(null);
  const gradId = useId();
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const wrap = wrapRef.current;
    const beam = beamRef.current;
    if (!wrap || !beam) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      gsap.set(beam, { clearProps: "all" });
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const setup = () => {
      if (cancelled || !wrapRef.current || !beamRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: "top 92%",
            once: true,
          },
        });

        tl.fromTo(
          beam,
          { drawSVG: "50% 50%", opacity: 0.9 },
          {
            drawSVG: "0% 100%",
            opacity: 0.45,
            duration: 1.05,
            ease: "quantumOut",
          },
          0
        );

        if (leftMarkRef.current && rightMarkRef.current) {
          tl.fromTo(
            [leftMarkRef.current, rightMarkRef.current],
            { scale: 0.4, rotate: -90 },
            {
              scale: 1,
              rotate: 0,
              duration: 0.65,
              ease: "kineticSnap",
            },
            0.12
          );
        }
      }, wrap);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      idleId = win.requestIdleCallback(setup, { timeout: 700 });
    } else {
      timeoutId = window.setTimeout(setup, 100);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      ctx?.revert();
    };
  }, [paused]);

  return (
    <div ref={wrapRef} className="relative w-full h-3 flex items-center my-2" aria-hidden="true">
      <svg
        viewBox="0 0 1200 2"
        preserveAspectRatio="none"
        className="w-full h-[1.5px] overflow-visible"
      >
        <line
          x1="0"
          y1="1"
          x2="1200"
          y2="1"
          stroke="currentColor"
          className="text-black/[0.06] dark:text-white/[0.06]"
          strokeWidth="1"
        />
        <line
          ref={beamRef}
          x1="0"
          y1="1"
          x2="1200"
          y2="1"
          stroke={`url(#${gradId})`}
          strokeWidth="1.5"
        />
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="rgba(34,211,238,0)" />
            <stop offset="20%" stopColor="#22d3ee" />
            <stop offset="50%" stopColor="#a78bfa" />
            <stop offset="80%" stopColor="#10b981" />
            <stop offset="100%" stopColor="rgba(16,185,129,0)" />
          </linearGradient>
        </defs>
      </svg>
      <span
        ref={leftMarkRef}
        className="absolute left-0 font-mono text-[10px] text-cyan-600/70 dark:text-cyan-400/70 select-none leading-none"
      >
        +
      </span>
      <span
        ref={rightMarkRef}
        className="absolute right-0 font-mono text-[10px] text-emerald-600/70 dark:text-emerald-400/70 select-none leading-none"
      >
        +
      </span>
    </div>
  );
}
