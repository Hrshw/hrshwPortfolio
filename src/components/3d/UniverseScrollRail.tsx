"use client";

import React, { useEffect, useState } from "react";
import { useUniverseMotionPaused } from "@/lib/universe-motion";
import { gsapScrollTo } from "@/lib/gsap-plugins";

interface RulerStop {
  id: string;
  label: string;
  color: string;
}

const RULER_STOPS: RulerStop[] = [
  { id: "section-hero", label: "00 · Hero", color: "#22d3ee" },
  { id: "section-about", label: "01 · Dossier", color: "#38bdf8" },
  { id: "section-enterprise", label: "02 · Enterprise", color: "#a78bfa" },
  { id: "section-projects", label: "03 · Systems", color: "#06b6d4" },
  { id: "section-system-design", label: "04 · Topology", color: "#10b981" },
  { id: "section-experience", label: "05 · Timeline", color: "#22d3ee" },
  { id: "section-skills", label: "06 · Stack", color: "#f59e0b" },
  { id: "section-writing", label: "07 · Writing", color: "#a78bfa" },
  { id: "section-testimonials", label: "08 · Notes", color: "#38bdf8" },
  { id: "section-certifications", label: "09 · Certs", color: "#22d3ee" },
  { id: "section-contact", label: "10 · Contact", color: "#34d399" },
];

/**
 * Ultra-compact 20px-wide edge tick indicator on far right viewport margin.
 * Labels float as out-of-flow hover tooltips ONLY when hovered, so zero text is ever covered!
 */
export default function UniverseScrollRail() {
  const [activeIndex, setActiveIndex] = useState(0);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const onScroll = () => {
      let found = 0;
      const threshold = window.innerHeight * 0.45;
      for (let i = 0; i < RULER_STOPS.length; i++) {
        const el = document.getElementById(RULER_STOPS[i].id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          found = i;
        }
      }
      setActiveIndex(found);
    };

    if (window.scrollY > 0) onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const jumpTo = (domId: string) => {
    gsapScrollTo(`#${domId}`, {
      offsetY: domId === "section-enterprise" || domId === "section-hero" ? 0 : 64,
      duration: 1.0,
      instant: paused,
    });
  };

  return (
    <nav
      aria-label="Section Progress Rail"
      className="hidden xl:flex fixed right-2 top-1/2 -translate-y-1/2 z-40 flex-col items-center gap-0.5 py-2 px-1 rounded-full bg-white/65 dark:bg-[#080B13]/65 backdrop-blur-md border border-slate-900/10 dark:border-white/10 shadow-sm"
    >
      {RULER_STOPS.map((stop, idx) => {
        const isActive = idx === activeIndex;
        const isVisited = idx < activeIndex;
        return (
          <button
            key={stop.id}
            type="button"
            onClick={() => jumpTo(stop.id)}
            aria-label={stop.label}
            aria-current={isActive ? "location" : undefined}
            className="group relative flex items-center justify-center w-6 h-6 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            {/* Out-of-flow hover tooltip — never widens the rail or covers page text */}
            <span className="pointer-events-none absolute right-full mr-2.5 px-2.5 py-1 rounded-md bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-mono text-[10px] uppercase tracking-wider whitespace-nowrap opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all shadow-md">
              {stop.label}
            </span>

            <span
              className={`block rounded-full transition-all duration-300 ${
                isActive
                  ? "w-3.5 h-1.5 shadow-[0_0_8px_rgba(34,211,238,0.8)]"
                  : isVisited
                  ? "w-2 h-1 bg-cyan-500/65 group-hover:w-3"
                  : "w-1.5 h-1 bg-zinc-400/60 dark:bg-zinc-600 group-hover:w-3 group-hover:bg-cyan-400"
              }`}
              style={isActive ? { backgroundColor: stop.color } : undefined}
            />
          </button>
        );
      })}
    </nav>
  );
}
