"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

export type RevealVariant = "tilt-up" | "split-left" | "split-right" | "depth-zoom";

interface ScrollReveal3DProps {
  children: React.ReactNode;
  variant?: RevealVariant;
  className?: string;
}

/**
 * Continuous GSAP ScrollTrigger 3D spatial reveal wrapper (pedagogiaparma.it-style).
 * Scrubs smoothly with the scrollbar as elements enter the viewport, locking into
 * crisp flat focus with zero pin-spacer DOM mutation.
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
    gsap.registerPlugin(ScrollTrigger);
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    if (paused) {
      gsap.set(inner, { clearProps: "all" });
      return;
    }

    const fromVars: gsap.TweenVars =
      variant === "split-left"
        ? { x: -38, y: 24, rotateY: 6, opacity: 0.22, scale: 0.97 }
        : variant === "split-right"
        ? { x: 38, y: 24, rotateY: -6, opacity: 0.22, scale: 0.97 }
        : variant === "depth-zoom"
        ? { y: 40, scale: 0.94, opacity: 0.2 }
        : { y: 44, rotateX: 7, scale: 0.97, opacity: 0.25 };

    const ctx = gsap.context(() => {
      gsap.fromTo(inner, fromVars, {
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
          end: "top 42%",
          scrub: 0.65,
        },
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
