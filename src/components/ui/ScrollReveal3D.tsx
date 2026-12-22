"use client";

import React, { useEffect, useRef } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { onFirstScrollInteraction, useUniverseMotionPaused } from "@/lib/universe-motion";

export type RevealVariant = "tilt-up" | "split-left" | "split-right" | "depth-zoom";

interface ScrollReveal3DProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  className?: string;
}

/**
 * Continuous GSAP ScrollTrigger 3D spatial reveal wrapper.
 * - Preserves `opacity: 1` at all scroll positions so text always passes WCAG
 *   AA contrast even before scrolling reaches the card.
 * - Schedules ScrollTrigger creation via `requestIdleCallback` so initial
 *   hydration stays non-blocking on mobile CPUs.
 */
export default function ScrollReveal3D({
  children,
  variant = "tilt-up",
  className = "",
}: ScrollReveal3DProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      gsap.set(inner, { clearProps: "all" });
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const setup = () => {
      if (cancelled || !outerRef.current || !innerRef.current) return;
      ensureGsapPlugins();

      const desktopFrom: gsap.TweenVars =
        variant === "split-left"
          ? { x: -34, y: 22, rotateY: 5.5, scale: 0.965 }
          : variant === "split-right"
          ? { x: 34, y: 22, rotateY: -5.5, scale: 0.965 }
          : variant === "depth-zoom"
          ? { y: 34, scale: 0.945 }
          : { y: 36, rotateX: 6.5, scale: 0.965 };

      const mobileFrom: gsap.TweenVars =
        variant === "depth-zoom"
          ? { y: 28, scale: 0.955 }
          : { y: 32, rotateX: 5.5, scale: 0.965 };

      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        mm.add("(min-width: 768px)", () => {
          gsap.fromTo(inner, desktopFrom, {
            x: 0,
            y: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: outer,
              start: "top 92%",
              end: "top 44%",
              scrub: 0.55,
              invalidateOnRefresh: true,
            },
          });
        });

        mm.add("(max-width: 767px)", () => {
          gsap.fromTo(inner, mobileFrom, {
            x: 0,
            y: 0,
            rotateX: 0,
            rotateY: 0,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: outer,
              start: "top 96%",
              end: "top 58%",
              scrub: 0.4,
              invalidateOnRefresh: true,
            },
          });
        });
      }, outer);
    };

    const unsubscribe = onFirstScrollInteraction(setup);

    return () => {
      cancelled = true;
      unsubscribe();
      ctx?.revert();
    };
  }, [variant, paused]);

  return (
    <div ref={outerRef} className={className} style={{ perspective: "1200px" }}>
      <div ref={innerRef} className="h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
