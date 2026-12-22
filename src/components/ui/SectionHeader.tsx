"use client";

import React, { useEffect, useRef } from "react";
import { ensureGsapPlugins, gsap, SplitText } from "@/lib/gsap-plugins";
import { onFirstScrollInteraction, useUniverseMotionPaused } from "@/lib/universe-motion";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  headingLevel?: "h1" | "h2";
  action?: React.ReactNode;
  align?: "left" | "center";
}

/**
 * Editorial GSAP-choreographed section header:
 *  - ScrambleTextPlugin decodes the mono telemetry eyebrow
 *  - DrawSVGPlugin traces the cyan connector bar
 *  - SplitText (masked lines + words) reveals the display title with bespoke `quantumOut` ease
 */
export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  headingLevel = "h2",
  action,
  align = "left",
}: SectionHeaderProps) {
  const Heading = headingLevel;
  const centered = align === "center";
  const paused = useUniverseMotionPaused();

  const rootRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLSpanElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const eyebrowRef = useRef<HTMLSpanElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const actionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const headingEl = headingRef.current;
    if (!root || !headingEl) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      return;
    }

    let cancelled = false;
    let split: SplitText | null = null;
    let ctx: gsap.Context | null = null;

    const run = () => {
      if (cancelled || !rootRef.current || !headingRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
        split = SplitText.create(headingEl, {
          type: "lines,words",
          mask: "lines",
          aria: "auto",
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: root,
            start: "top 88%",
            once: true,
          },
        });

        if (indexRef.current) {
          tl.fromTo(
            indexRef.current,
            { x: -8 },
            { x: 0, duration: 0.45, ease: "quantumOut" },
            0
          );
        }

        if (lineRef.current) {
          tl.fromTo(
            lineRef.current,
            { drawSVG: "0%" },
            { drawSVG: "100%", duration: 0.55, ease: "quantumOut" },
            0.05
          );
        }

        if (eyebrowRef.current) {
          tl.to(
            eyebrowRef.current,
            {
              duration: 0.72,
              scrambleText: {
                text: eyebrow,
                chars: "01/\\>_#",
                speed: 0.65,
                revealDelay: 0.05,
              },
              ease: "none",
            },
            0.06
          );
        }

        tl.from(
          split.words,
          {
            yPercent: 95,
            rotateX: -18,
            duration: 0.72,
            stagger: 0.032,
            ease: "quantumOut",
            transformOrigin: "50% 100%",
          },
          0.08
        );

        if (descRef.current) {
          tl.fromTo(
            descRef.current,
            { y: 14 },
            { y: 0, duration: 0.62, ease: "quantumOut" },
            0.22
          );
        }

        if (actionRef.current) {
          tl.fromTo(
            actionRef.current,
            { y: 12 },
            { y: 0, duration: 0.55, ease: "quantumOut" },
            0.26
          );
        }
      }, root);
    };

    const unsubscribe = onFirstScrollInteraction(() => {
      if (cancelled) return;
      if (typeof document !== "undefined" && document.fonts?.ready) {
        document.fonts.ready.then(run);
      } else {
        run();
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
      split?.revert();
      ctx?.revert();
    };
  }, [eyebrow, title, paused]);

  return (
    <div
      ref={rootRef}
      className={`mb-14 md:mb-16 ${
        centered
          ? "text-center max-w-3xl mx-auto flex flex-col items-center"
          : "flex flex-col md:flex-row md:items-end justify-between gap-6"
      }`}
    >
      <div className={centered ? "flex flex-col items-center" : "max-w-2xl"}>
        <div className="inline-flex items-center gap-2.5 mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
          <span ref={indexRef} className="text-cyan-700 dark:text-cyan-400 font-semibold">
            {index}
          </span>
          <svg
            viewBox="0 0 24 2"
            className="w-6 h-[2px] overflow-visible"
            aria-hidden="true"
          >
            <line
              ref={lineRef}
              x1="0"
              y1="1"
              x2="24"
              y2="1"
              stroke="currentColor"
              className="text-cyan-600/70 dark:text-cyan-400/70"
              strokeWidth="1.5"
            />
          </svg>
          <span ref={eyebrowRef}>{eyebrow}</span>
        </div>

        <Heading
          ref={headingRef}
          style={{ perspective: "900px" }}
          className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.035em] leading-[1.08] text-zinc-950 dark:text-white"
        >
          {title}
        </Heading>

        {description && (
          <p
            ref={descRef}
            className="mt-4 text-base md:text-lg text-zinc-700 dark:text-zinc-300 font-normal leading-relaxed"
          >
            {description}
          </p>
        )}
      </div>

      {action && !centered && (
        <div ref={actionRef} className="shrink-0">
          {action}
        </div>
      )}
    </div>
  );
}
