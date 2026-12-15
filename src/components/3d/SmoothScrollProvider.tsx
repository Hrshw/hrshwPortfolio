"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { universeScrollState, useUniverseMotionPaused } from "@/lib/universe-motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Unified GSAP ScrollTrigger + Lenis smooth-scroll synchronization.
 * Runs Lenis off `gsap.ticker` so pinned ScrollTrigger chapters (Hero 3D Portal Dive
 * and Pinned Horizontal Career Story Ribbon) stay sub-pixel locked with zero jitter.
 */
export default function SmoothScrollProvider() {
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const updateScrollTelemetry = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const y = window.scrollY;
      universeScrollState.scrollY = y;
      universeScrollState.targetProgress = Math.min(1, Math.max(0, y / maxScroll));
    };

    const onPointerMove = (e: PointerEvent) => {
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

    ScrollTrigger.refresh();

    return () => {
      gsap.ticker.remove(tickerFn);
      lenis?.destroy();
      window.removeEventListener("scroll", updateScrollTelemetry);
      window.removeEventListener("resize", updateScrollTelemetry);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [paused]);

  return null;
}
