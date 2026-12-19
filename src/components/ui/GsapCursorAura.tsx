"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

/**
 * Ultra-lightweight 120fps GSAP `quickTo` precision telemetry cursor aura.
 * Runs exclusively on desktop fine-pointer devices (`(pointer: fine)`), never
 * hides the native OS cursor, never blocks pointer events, and cleanly expands
 * into a cyan orbital reticle when hovering interactive links or controls.
 */
export default function GsapCursorAura() {
  const outerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const outer = outerRef.current;
    const dot = dotRef.current;
    if (!outer || !dot) return;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (paused || !isFinePointer || prefersReduced) {
      gsap.set([outer, dot], { opacity: 0 });
      return;
    }

    gsap.set([outer, dot], { xPercent: -50, yPercent: -50, opacity: 0 });

    const xOuter = gsap.quickTo(outer, "x", { duration: 0.42, ease: "power3.out" });
    const yOuter = gsap.quickTo(outer, "y", { duration: 0.42, ease: "power3.out" });
    const xDot = gsap.quickTo(dot, "x", { duration: 0.14, ease: "power2.out" });
    const yDot = gsap.quickTo(dot, "y", { duration: 0.14, ease: "power2.out" });

    let visible = false;
    let interactive = false;

    const setInteractive = (next: boolean) => {
      if (next === interactive) return;
      interactive = next;
      gsap.to(outer, {
        scale: next ? 1.65 : 1,
        borderColor: next ? "rgba(34, 211, 238, 0.72)" : "rgba(34, 211, 238, 0.32)",
        backgroundColor: next ? "rgba(34, 211, 238, 0.08)" : "rgba(34, 211, 238, 0)",
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(dot, {
        scale: next ? 0.55 : 1,
        opacity: next ? 0.95 : 0.7,
        duration: 0.22,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to([outer, dot], { opacity: 1, duration: 0.3, ease: "power2.out" });
      }
      xOuter(e.clientX);
      yOuter(e.clientY);
      xDot(e.clientX);
      yDot(e.clientY);

      const target = e.target as HTMLElement | null;
      const hit = Boolean(target?.closest("a, button, [role='button'], input, textarea, select"));
      setInteractive(hit);
    };

    const onPointerDown = () => {
      gsap.to(outer, { scale: interactive ? 1.3 : 0.82, duration: 0.14, ease: "power2.out" });
    };

    const onPointerUp = () => {
      gsap.to(outer, { scale: interactive ? 1.65 : 1, duration: 0.26, ease: "elastic.out(1, 0.45)" });
    };

    const onPointerLeave = () => {
      visible = false;
      gsap.to([outer, dot], { opacity: 0, duration: 0.25 });
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [paused]);

  return (
    <div className="pointer-events-none fixed inset-0 z-[70] hidden lg:block" aria-hidden="true">
      <div
        ref={outerRef}
        className="fixed top-0 left-0 w-9 h-9 rounded-full border border-cyan-400/35 will-change-transform opacity-0"
      />
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.85)] will-change-transform opacity-0"
      />
    </div>
  );
}
