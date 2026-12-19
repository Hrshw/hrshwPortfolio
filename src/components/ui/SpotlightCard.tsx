"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accent?: "cyan" | "emerald" | "amber" | "violet";
  as?: "div" | "article" | "section";
  /** Enables subtle GSAP quickTo 3D perspective tilt on fine pointers */
  tilt?: boolean;
}

const ACCENT_VARS: Record<NonNullable<SpotlightCardProps["accent"]>, { bg: string; border: string }> = {
  cyan: {
    bg: "rgba(34, 211, 238, 0.10)",
    border: "rgba(34, 211, 238, 0.45)",
  },
  emerald: {
    bg: "rgba(16, 185, 129, 0.10)",
    border: "rgba(16, 185, 129, 0.45)",
  },
  amber: {
    bg: "rgba(245, 158, 11, 0.10)",
    border: "rgba(245, 158, 11, 0.45)",
  },
  violet: {
    bg: "rgba(167, 139, 250, 0.11)",
    border: "rgba(167, 139, 250, 0.45)",
  },
};

export default function SpotlightCard({
  children,
  accent = "cyan",
  as: Tag = "div",
  tilt = false,
  className = "",
  style,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();
  const rotXTo = useRef<gsap.QuickToFunc | null>(null);
  const rotYTo = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !tilt) return;

    const isFine = window.matchMedia("(pointer: fine)").matches;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || !isFine || prefersReduced) {
      rotXTo.current = null;
      rotYTo.current = null;
      gsap.set(el, { clearProps: "rotateX,rotateY,transformPerspective" });
      return;
    }

    gsap.set(el, { transformPerspective: 1000 });
    rotXTo.current = gsap.quickTo(el, "rotateX", { duration: 0.45, ease: "power3.out" });
    rotYTo.current = gsap.quickTo(el, "rotateY", { duration: 0.45, ease: "power3.out" });

    return () => {
      rotXTo.current = null;
      rotYTo.current = null;
      gsap.set(el, { clearProps: "rotateX,rotateY,transformPerspective" });
    };
  }, [tilt, paused]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      const rx = e.clientX - rect.left;
      const ry = e.clientY - rect.top;
      el.style.setProperty("--mx", `${rx}px`);
      el.style.setProperty("--my", `${ry}px`);

      if (tilt && rotXTo.current && rotYTo.current) {
        const nx = (rx / Math.max(1, rect.width) - 0.5) * 2;
        const ny = (ry / Math.max(1, rect.height) - 0.5) * 2;
        rotXTo.current(-ny * 2.4);
        rotYTo.current(nx * 2.4);
      }
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      el.style.setProperty("--mx", "-999px");
      el.style.setProperty("--my", "-999px");
      if (tilt && rotXTo.current && rotYTo.current) {
        rotXTo.current(0);
        rotYTo.current(0);
      }
    }
    onMouseLeave?.(e);
  };

  const vars = ACCENT_VARS[accent];
  const mergedStyle = {
    ...style,
    "--spot-color": vars.bg,
    "--spot-border": vars.border,
  } as React.CSSProperties;

  return (
    <Tag
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={mergedStyle}
      className={`spotlight-card surface-specular rounded-3xl border border-slate-900/[0.1] dark:border-white/[0.09] bg-white/95 dark:bg-[#0A0B10]/90 backdrop-blur-xl transition-colors duration-300 ${className}`}
      {...rest}
    >
      <div className="relative z-10 h-full w-full">{children}</div>
    </Tag>
  );
}
