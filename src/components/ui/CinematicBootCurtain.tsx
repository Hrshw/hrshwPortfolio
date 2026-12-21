"use client";

import React, { useEffect, useRef, useState } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

const SESSION_KEY = "rs-portfolio-boot-curtain-v1";

/**
 * Ultra-fast (~0.85s) session-once GSAP studio boot curtain.
 * - Renders strictly client-side when unseen in the current browser session
 *   so SSR HTML, SEO crawlers, and repeat reloads remain instant.
 * - Displays a crisp monospace `00 -> 100%` telemetry counter, a DrawSVGPlugin
 *   laser bar, and `RS // AP-SOUTH-1`, then splits open into top & bottom shutters.
 */
export default function CinematicBootCurtain() {
  const paused = useUniverseMotionPaused();
  const [visible, setVisible] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const topShutterRef = useRef<HTMLDivElement>(null);
  const bottomShutterRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const beamRef = useRef<SVGLineElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (paused) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY) === "1") return;
      window.sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      return;
    }

    const rafId = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(rafId);
  }, [paused]);

  useEffect(() => {
    if (!visible) return;
    const root = rootRef.current;
    const topShutter = topShutterRef.current;
    const bottomShutter = bottomShutterRef.current;
    const hud = hudRef.current;
    const counter = counterRef.current;
    const beam = beamRef.current;
    if (!root || !topShutter || !bottomShutter || !hud || !counter || !beam) return;

    ensureGsapPlugins();

    const ctx = gsap.context(() => {
      const progress = { val: 0 };
      gsap.set(beam, { drawSVG: "0%" });

      const tl = gsap.timeline({
        onComplete: () => setVisible(false),
      });

      // Phase 1 (0.00 -> 0.52s): Rapid 00 -> 100% telemetry charge + DrawSVG cyan laser
      tl.to(
        progress,
        {
          val: 100,
          duration: 0.52,
          ease: "power2.inOut",
          onUpdate: () => {
            const v = Math.round(progress.val);
            counter.textContent = String(v).padStart(3, "0");
            if (statusRef.current) {
              statusRef.current.textContent =
                v < 45
                  ? "MOUNTING QUANTUM FIELD"
                  : v < 85
                  ? "SYNCING AP-SOUTH-1 TELEMETRY"
                  : "SYSTEMS NOMINAL";
            }
          },
        },
        0
      );

      tl.to(
        beam,
        {
          drawSVG: "100%",
          duration: 0.52,
          ease: "power2.inOut",
        },
        0
      );

      // Phase 2 (0.56 -> 0.94s): Fade center HUD + slice shutters open vertically
      tl.to(
        hud,
        {
          opacity: 0,
          scale: 0.96,
          duration: 0.22,
          ease: "power2.in",
        },
        0.54
      );

      tl.to(
        topShutter,
        {
          yPercent: -102,
          duration: 0.46,
          ease: "quantumOut",
        },
        0.6
      );

      tl.to(
        bottomShutter,
        {
          yPercent: 102,
          duration: 0.46,
          ease: "quantumOut",
        },
        0.6
      );
    }, root);

    return () => ctx.revert();
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-[120] pointer-events-none select-none overflow-hidden"
    >
      {/* Top & Bottom Precision Obsidian Shutters */}
      <div
        ref={topShutterRef}
        className="absolute inset-x-0 top-0 h-1/2 bg-[#05060B] border-b border-cyan-500/20 will-change-transform"
      />
      <div
        ref={bottomShutterRef}
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[#05060B] border-t border-cyan-500/20 will-change-transform"
      />

      {/* Center Aerospace Telemetry HUD */}
      <div
        ref={hudRef}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-white"
      >
        <div className="w-full max-w-xs flex flex-col gap-3">
          <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.2em] uppercase text-zinc-400">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
              <span className="text-white font-semibold">RS // AP-SOUTH-1</span>
            </span>
            <span className="tabular-nums text-cyan-400 font-semibold">
              <span ref={counterRef}>000</span>%
            </span>
          </div>

          <svg viewBox="0 0 320 4" className="w-full h-1 overflow-visible" fill="none">
            <line
              x1="0"
              y1="2"
              x2="320"
              y2="2"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <line
              ref={beamRef}
              x1="0"
              y1="2"
              x2="320"
              y2="2"
              stroke="url(#bootCurtainGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="bootCurtainGrad" x1="0" y1="0" x2="320" y2="0" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#a78bfa" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
          </svg>

          <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.16em] uppercase text-zinc-500">
            <span ref={statusRef}>INITIALIZING 3D UNIVERSE</span>
            <span>NEXT.JS · GSAP</span>
          </div>
        </div>
      </div>
    </div>
  );
}
