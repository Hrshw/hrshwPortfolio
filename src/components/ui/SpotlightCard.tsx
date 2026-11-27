"use client";

import React, { useRef } from "react";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accent?: "cyan" | "emerald" | "amber" | "violet";
  as?: "div" | "article" | "section";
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
  className = "",
  style,
  onMouseMove,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      el.style.setProperty("--my", `${e.clientY - rect.top}px`);
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      el.style.setProperty("--mx", "-999px");
      el.style.setProperty("--my", "-999px");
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
