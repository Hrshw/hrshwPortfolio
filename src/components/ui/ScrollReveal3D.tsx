"use client";

import React, { useEffect, useRef } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

export type RevealVariant = "tilt-up" | "split-left" | "split-right" | "depth-zoom";

interface ScrollReveal3DProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  className?: string;
}

/**
 * Continuous GSAP ScrollTrigger 3D spatial reveal wrapper.
 * - Desktop (>= 768px): full directional 3D convergence (split-left/right, rotateY/X, depth-zoom).
 * - Mobile (< 768px): vertical 3D perspective lift & scale without horizontal sideways drift,
 *   reaching 100% opacity smoothly by mid-viewport.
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
    ensureGsapPlugins();
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      gsap.set(inner, { clearProps: "all" });
      return;
    }

    const desktopFrom: gsap.TweenVars =
      variant === "split-left"
        ? { x: -42, y: 26, rotateY: 6.5, opacity: 0.18, scale: 0.96 }
        : variant === "split-right"
        ? { x: 42, y: 26, rotateY: -6.5, opacity: 0.18, scale: 0.96 }
        : variant === "depth-zoom"
        ? { y: 42, scale: 0.93, opacity: 0.18 }
        : { y: 46, rotateX: 7.5, scale: 0.96, opacity: 0.2 };

    const mobileFrom: gsap.TweenVars =
      variant === "depth-zoom"
        ? { y: 38, scale: 0.93, opacity: 0.18 }
        : { y: 46, rotateX: 7.5, scale: 0.95, opacity: 0.18 };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 768px)", () => {
        gsap.fromTo(inner, desktopFrom, {
          x: 0,
          y: 0,
          rotateX: 0,
          rotateY: 0,
          scale: 1,
          opacity: 1,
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
          opacity: 1,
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

    return () => ctx.revert();
  }, [variant, paused]);

  return (
    <div ref={outerRef} className={className} style={{ perspective: "1200px" }}>
      <div ref={innerRef} className="h-full will-change-transform">
        {children}
      </div>
    </div>
  );
}
