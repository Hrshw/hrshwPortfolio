"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ensureGsapPlugins, gsap, ScrollTrigger } from "@/lib/gsap-plugins";
import { universeScrollState, useUniverseMotionPaused } from "@/lib/universe-motion";

ensureGsapPlugins();

/**
 * Unified GSAP ScrollTrigger + Lenis smooth-scroll synchronization.
 * - Desktop (fine pointer): runs Lenis off `gsap.ticker` so pinned ScrollTrigger chapters
 *   stay sub-pixel locked with zero jitter.
 * - Mobile / Touch (coarse pointer): preserves crisp native touch inertia while feeding
 *   live scroll progress & scroll velocity directly into `universeScrollState` and
 *   refreshing ScrollTrigger after fonts & dynamic 3D sections settle.
 */
export default function SmoothScrollProvider() {
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    ensureGsapPlugins();

    let lastY = window.scrollY;
    let lastTime = performance.now();

    const updateScrollTelemetry = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      const now = performance.now();
      const dt = Math.max(8, now - lastTime);

      universeScrollState.scrollY = y;
      universeScrollState.targetProgress = Math.min(1, Math.max(0, y / maxScroll));
      universeScrollState.velocity = ((y - lastY) / dt) * 16.67;

      lastY = y;
      lastTime = now;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      universeScrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      universeScrollState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    updateScrollTelemetry();
    window.addEventListener("scroll", updateScrollTelemetry, { passive: true });
    window.addEventListener("resize", updateScrollTelemetry, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let lenis: Lenis | null = null;
    const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

    const tickerFn = (time: number) => {
      lenis?.raf(time * 1000);
    };

    if (!paused && !isCoarsePointer) {
      lenis = new Lenis({
        duration: 1.08,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });

      lenis.on("scroll", (e: { scroll: number; limit: number; velocity: number }) => {
        universeScrollState.scrollY = e.scroll;
        universeScrollState.targetProgress =
          e.limit > 0 ? Math.min(1, Math.max(0, e.scroll / e.limit)) : 0;
        universeScrollState.velocity = e.velocity;
        ScrollTrigger.update();
      });

      gsap.ticker.add(tickerFn);
      gsap.ticker.lagSmoothing(0);
    }

    // Refresh ScrollTrigger once fonts & async dynamic canvases settle layout height
    const refreshLater = () => {
      updateScrollTelemetry();
      ScrollTrigger.refresh();
    };

    ScrollTrigger.refresh();
    const t1 = window.setTimeout(refreshLater, 450);
    const t2 = window.setTimeout(refreshLater, 1400);
    window.addEventListener("load", refreshLater);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(refreshLater);
    }

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("load", refreshLater);
      gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      window.removeEventListener("scroll", updateScrollTelemetry);
      window.removeEventListener("resize", updateScrollTelemetry);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [paused]);

  return null;
}
