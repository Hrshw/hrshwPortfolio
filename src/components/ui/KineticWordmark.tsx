"use client";

import React, { useEffect, useRef, useState } from "react";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { onFirstScrollInteraction, useUniverseMotionPaused } from "@/lib/universe-motion";

interface LetterSpec {
  char: string;
  color: string;
  glow: string;
  isSpace: boolean;
  compactIdx: number;
}

const PRISM_PALETTE: { color: string; glow: string }[] = [
  { color: "#22d3ee", glow: "rgba(34, 211, 238, 0.55)" },  // R - Cyan
  { color: "#38bdf8", glow: "rgba(56, 189, 248, 0.55)" },  // A - Sky
  { color: "#60a5fa", glow: "rgba(96, 165, 250, 0.55)" },  // H - Electric Blue
  { color: "#818cf8", glow: "rgba(129, 140, 248, 0.55)" }, // U - Indigo
  { color: "#a78bfa", glow: "rgba(167, 139, 250, 0.55)" }, // L - Violet
  { color: "#c084fc", glow: "rgba(192, 132, 252, 0.55)" }, // (space)
  { color: "#e879f9", glow: "rgba(232, 121, 249, 0.55)" }, // S - Fuchsia
  { color: "#f472b6", glow: "rgba(244, 114, 182, 0.55)" }, // H - Pink
  { color: "#fb7185", glow: "rgba(251, 113, 133, 0.55)" }, // E - Rose
  { color: "#fb923c", glow: "rgba(251, 146, 60, 0.55)" },  // K - Orange
  { color: "#fbbf24", glow: "rgba(251, 191, 36, 0.55)" },  // H - Amber
  { color: "#a3e635", glow: "rgba(163, 230, 53, 0.52)" },  // A - Lime
  { color: "#34d399", glow: "rgba(52, 211, 153, 0.55)" },  // W - Emerald
  { color: "#2dd4bf", glow: "rgba(45, 212, 191, 0.55)" },  // A - Teal
  { color: "#22d3ee", glow: "rgba(34, 211, 238, 0.55)" },  // T - Cyan
];

const TEXT = "RAHUL SHEKHAWAT";

const LETTERS: LetterSpec[] = (() => {
  let cIdx = -1;
  return TEXT.split("").map((char, idx) => {
    const swatch = PRISM_PALETTE[idx % PRISM_PALETTE.length];
    const isSpace = char === " ";
    if (!isSpace) cIdx += 1;
    return {
      char,
      color: swatch.color,
      glow: swatch.glow,
      isSpace,
      compactIdx: isSpace ? -1 : cIdx,
    };
  });
})();

/**
 * Interactive Kinetic Prism Wordmark powered by GSAP 3.15:
 *  - Modern holographic outline typography with an automatic ambient aurora shimmer wave.
 *  - Continuous cursor-proximity Gaussian magnetic wave: gliding across lifts & leans
 *    neighboring letters smoothly while lighting each character in its own neon spectrum color.
 *  - Elastic spring snap-back (`elastic.out`) on leave + clickable/tappable 3D flip shockwave!
 */
export default function KineticWordmark() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const glowOrbRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const orbXToRef = useRef<gsap.QuickToFunc | null>(null);
  const hoveringRef = useRef(false);
  const [activeHue, setActiveHue] = useState("#22d3ee");
  const paused = useUniverseMotionPaused();

  // 1. ScrollTrigger 3D staggered entrance + ambient aurora wave + quickTo halo
  useEffect(() => {
    const wrap = wrapRef.current;
    const orb = glowOrbRef.current;
    if (!wrap) return;

    const activeLetters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => Boolean(el)
    );
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (paused || prefersReduced) {
      gsap.set(activeLetters, { clearProps: "all" });
      return;
    }

    let cancelled = false;
    let ambientTimer: number | undefined;
    let ctx: gsap.Context | null = null;

    const unsubscribe = onFirstScrollInteraction(() => {
      if (cancelled || !wrapRef.current) return;
      ensureGsapPlugins();

      if (orb) {
        orbXToRef.current = gsap.quickTo(orb, "x", { duration: 0.35, ease: "power3.out" });
      }

      ctx = gsap.context(() => {
        // Dramatic 3D perspective sweep entrance when footer scrolls into view
        gsap.fromTo(
          activeLetters,
          {
            yPercent: 65,
            rotateX: -55,
            opacity: 0,
          },
          {
            yPercent: 0,
            rotateX: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.032,
            ease: "quantumOut",
            transformOrigin: "50% 100%",
            scrollTrigger: {
              trigger: wrap,
              start: "top 92%",
              once: true,
            },
          }
        );

        // Gentle ambient aurora ripple across letters every 5.2s when not hovered
        const runAmbientWave = () => {
          if (hoveringRef.current || document.hidden) return;
          const tl = gsap.timeline();
          activeLetters.forEach((el, idx) => {
            const spec = LETTERS[Number(el.dataset.letterIdx)];
            if (!spec) return;
            tl.to(
              el,
              {
                y: -8,
                color: spec.color,
                textShadow: `0 0 24px ${spec.glow}`,
                duration: 0.28,
                ease: "power2.out",
              },
              idx * 0.045
            ).to(
              el,
              {
                y: 0,
                clearProps: "color,textShadow",
                duration: 0.55,
                ease: "power2.inOut",
              },
              idx * 0.045 + 0.28
            );
          });
        };

        ambientTimer = window.setInterval(runAmbientWave, 5200);
      }, wrap);
    });

    return () => {
      cancelled = true;
      unsubscribe();
      if (ambientTimer) window.clearInterval(ambientTimer);
      orbXToRef.current = null;
      ctx?.revert();
    };
  }, [paused]);

  // 2. Continuous Cursor-Proximity Gaussian Wave + Multi-Color Prism Bloom
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const wrap = wrapRef.current;
    if (!wrap || paused) return;

    hoveringRef.current = true;
    const wrapRect = wrap.getBoundingClientRect();
    const relX = e.clientX - wrapRect.left;

    if (glowOrbRef.current && orbXToRef.current) {
      orbXToRef.current(relX);
      gsap.to(glowOrbRef.current, { opacity: 0.85, duration: 0.25, overwrite: "auto" });
    }

    const sigma = Math.max(85, wrapRect.width * 0.11);
    let closestDist = Infinity;
    let closestColor = "#22d3ee";

    letterRefs.current.forEach((el) => {
      if (!el) return;
      const spec = LETTERS[Number(el.dataset.letterIdx)];
      if (!spec) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const dx = e.clientX - centerX;
      const absDx = Math.abs(dx);

      if (absDx < closestDist) {
        closestDist = absDx;
        closestColor = spec.color;
      }

      const influence = Math.exp(-(absDx * absDx) / (2 * sigma * sigma));

      if (influence > 0.08) {
        const liftY = -28 * influence;
        const scaleY = 1 + 0.22 * influence;
        const scaleX = 1 + 0.06 * influence;
        const rotZ = gsap.utils.clamp(-8, 8, -dx * 0.045) * influence;

        gsap.to(el, {
          y: liftY,
          scaleY,
          scaleX,
          rotateZ: rotZ,
          color: spec.color,
          WebkitTextStrokeColor: spec.color,
          textShadow: `0 0 ${Math.round(32 * influence)}px ${spec.glow}, 0 8px ${Math.round(22 * influence)}px ${spec.glow}`,
          duration: 0.26,
          ease: "power2.out",
          overwrite: "auto",
        });
      } else {
        gsap.to(el, {
          y: 0,
          scaleX: 1,
          scaleY: 1,
          rotateZ: 0,
          clearProps: "color,WebkitTextStrokeColor,textShadow",
          duration: 0.45,
          ease: "power3.out",
          overwrite: "auto",
        });
      }
    });

    setActiveHue(closestColor);
  };

  // 3. Tactile Elastic Spring Settle on Leave
  const handleMouseLeave = () => {
    hoveringRef.current = false;
    if (paused) return;

    if (glowOrbRef.current) {
      gsap.to(glowOrbRef.current, { opacity: 0, duration: 0.45, overwrite: "auto" });
    }

    const activeLetters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => Boolean(el)
    );
    gsap.to(activeLetters, {
      y: 0,
      scaleX: 1,
      scaleY: 1,
      rotateZ: 0,
      rotateY: 0,
      clearProps: "color,WebkitTextStrokeColor,textShadow",
      duration: 0.85,
      ease: "elastic.out(1, 0.42)",
      stagger: 0.012,
      overwrite: "auto",
    });
  };

  // 4. Click / Tap 3D Kinetic Prism Shockwave radiating from clicked character
  const triggerShockwave = (clickedCompactIndex: number) => {
    if (paused) return;
    ensureGsapPlugins();

    const activeLetters = letterRefs.current.filter(
      (el): el is HTMLSpanElement => Boolean(el)
    );
    if (!activeLetters.length) return;

    const tl = gsap.timeline();
    activeLetters.forEach((el, i) => {
      const spec = LETTERS[Number(el.dataset.letterIdx)];
      const dist = Math.abs(i - clickedCompactIndex);
      const delay = dist * 0.038;

      tl.to(
        el,
        {
          y: -26,
          rotateY: 360,
          scaleY: 1.18,
          color: spec.color,
          WebkitTextStrokeColor: spec.color,
          textShadow: `0 0 36px ${spec.glow}`,
          duration: 0.58,
          ease: "back.out(1.6)",
          overwrite: "auto",
        },
        delay
      ).to(
        el,
        {
          y: 0,
          rotateY: 0,
          scaleY: 1,
          clearProps: "color,WebkitTextStrokeColor,textShadow",
          duration: 0.72,
          ease: "elastic.out(1, 0.45)",
        },
        delay + 0.48
      );
    });
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      className="relative mt-10 pt-8 pb-3 border-t border-black/[0.06] dark:border-white/[0.07] select-none"
    >
      {/* Dynamic Cursor-Tracked Prism Aurora Halo (clipped vertically so it never adds scroll space) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          ref={glowOrbRef}
          className="absolute top-1/2 left-0 -translate-x-1/2 -translate-y-1/2 w-56 h-28 rounded-full blur-[54px] opacity-0 transition-colors duration-300"
          style={{ backgroundColor: activeHue }}
        />
      </div>

      {/* Full-Width 3D Perspective Kinetic Letter Row */}
      <div
        ref={rowRef}
        style={{ perspective: "900px" }}
        className="relative z-10 flex items-center justify-between font-display font-extrabold tracking-[-0.04em] leading-[0.92] text-[clamp(2.15rem,8.1vw,7.25rem)]"
      >
        {LETTERS.map((item, rawIdx) => {
          if (item.isSpace) {
            return (
              <span key={rawIdx} className="w-[0.28em] shrink-0" aria-hidden="true">
                {"\u00A0"}
              </span>
            );
          }

          return (
            <span
              key={rawIdx}
              ref={(el) => {
                letterRefs.current[item.compactIdx] = el;
              }}
              data-letter-idx={rawIdx}
              onClick={() => triggerShockwave(item.compactIdx)}
              style={{ transformOrigin: "50% 80%", transformStyle: "preserve-3d" }}
              className="kinetic-wordmark-char inline-block cursor-pointer will-change-transform text-slate-900/[0.08] dark:text-white/[0.07] [-webkit-text-stroke:1.25px_rgba(15,23,42,0.28)] dark:[-webkit-text-stroke:1.25px_rgba(255,255,255,0.24)]"
            >
              {item.char}
            </span>
          );
        })}
      </div>
    </div>
  );
}
