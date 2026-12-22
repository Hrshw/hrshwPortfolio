"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { ensureGsapPlugins, gsap, ScrollTrigger } from "@/lib/gsap-plugins";
import {
  onFirstScrollInteraction,
  universeScrollState,
  useUniverseMotionPaused,
} from "@/lib/universe-motion";

/**
 * Unified GSAP ScrollTrigger + Lenis smooth-scroll synchronization.
 * - Defers Lenis creation and ScrollTrigger.refresh() until the user's first
 *   scroll/wheel/touch/pointer/key interaction so initial desktop hydration
 *   executes zero forced reflows while activating smoothly on first input.
 * - Desktop (fine pointer): runs Lenis off `gsap.ticker` so pinned ScrollTrigger chapters
 *   stay sub-pixel locked with zero jitter.
 * - Mobile / Touch (coarse pointer): preserves crisp native touch inertia while feeding
 *   live scroll progress & scroll velocity directly into `universeScrollState`.
 */
export default function SmoothScrollProvider() {
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      universeScrollState.pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      universeScrollState.pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let cancelled = false;
    let lenis: Lenis | null = null;
    let tickerFn: ((time: number) => void) | null = null;
    let updateScrollTelemetry: (() => void) | null = null;
    let t1: number | undefined;

    const unsubscribe = onFirstScrollInteraction(() => {
      if (cancelled) return;
      ensureGsapPlugins();

      let lastY = window.scrollY;
      let lastTime = performance.now();

      updateScrollTelemetry = () => {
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

      updateScrollTelemetry();
      window.addEventListener("scroll", updateScrollTelemetry, { passive: true });
      window.addEventListener("resize", updateScrollTelemetry, { passive: true });

      const isCoarsePointer = window.matchMedia("(pointer: coarse)").matches;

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

        tickerFn = (time: number) => {
          lenis?.raf(time * 1000);
        };

        gsap.ticker.add(tickerFn);
        gsap.ticker.lagSmoothing(0);
      }

      // Single deferred refresh after scroll triggers register
      t1 = window.setTimeout(() => {
        if (cancelled) return;
        updateScrollTelemetry?.();
        ScrollTrigger.refresh();
      }, 350);
    });

    return () => {
      cancelled = true;
      unsubscribe();
      if (t1 !== undefined) window.clearTimeout(t1);
      if (tickerFn) gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      if (updateScrollTelemetry) {
        window.removeEventListener("scroll", updateScrollTelemetry);
        window.removeEventListener("resize", updateScrollTelemetry);
      }
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [paused]);

  return null;
}
