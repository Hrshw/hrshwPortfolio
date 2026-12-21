"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

interface MagneticProps {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}

/**
 * GSAP magnetic hover field with elastic spring snap-back on leave.
 */
export default function Magnetic({
  children,
  strength = 0.28,
  className = "inline-block",
}: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFine = window.matchMedia("(pointer: fine)").matches;
    if (paused || prefersReduced || !isFine) {
      gsap.set(el, { clearProps: "x,y" });
      return;
    }

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
      gsap.to(el, {
        x: dx,
        y: dy,
        duration: 0.4,
        ease: "power3.out",
        overwrite: "auto",
      });
    };

    const onLeave = () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.72,
        ease: "elastic.out(1, 0.38)",
        overwrite: "auto",
      });
    };

    el.addEventListener("mousemove", onMove, { passive: true });
    el.addEventListener("mouseleave", onLeave, { passive: true });

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: "x,y" });
    };
  }, [strength, paused]);

  return (
    <div ref={ref} className={`${className} will-change-transform`}>
      {children}
    </div>
  );
}
