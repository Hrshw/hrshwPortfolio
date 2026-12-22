"use client";

import React, { useEffect, useRef } from "react";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

const CREDENTIALS = [
  {
    title: "AWS Cloud Practitioner Essentials",
    issuer: "Amazon Web Services (AWS)",
    date: "Aug 2026",
    tag: "AWS Cloud",
    accent: "#22d3ee",
  },
  {
    title: "Full-Stack Web Developer",
    issuer: "Udemy · ID: UC-b69203e3…",
    date: "Jun 2024",
    tag: "Full-Stack",
    accent: "#a78bfa",
  },
  {
    title: "AWS S3 Basics",
    issuer: "Coursera Project Network · ID: YPL3X4P3DJT2",
    date: "Sep 2023",
    tag: "AWS Storage",
    accent: "#38bdf8",
  },
  {
    title: "AWS CloudFront: Multi-Origin S3 Delivery",
    issuer: "Coursera · ID: 8ZGMF5B7MKY5",
    date: "Aug 2023",
    tag: "AWS Edge",
    accent: "#10b981",
  },
  {
    title: "AWS Cloud9 IDE Foundations",
    issuer: "Coursera · ID: WJ99GBRRCVFY",
    date: "Aug 2023",
    tag: "AWS DevOps",
    accent: "#f59e0b",
  },
  {
    title: "Web Development & Digital Marketing",
    issuer: "Certificate of Training · Google Digital Garage",
    date: "2023",
    tag: "Foundations",
    accent: "#34d399",
  },
];

export default function CertificationsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || paused) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const setup = () => {
      if (cancelled || !gridRef.current) return;
      ensureGsapPlugins();
      ctx = gsap.context(() => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-cred-card]", grid);
        gsap.fromTo(
          cards,
          { y: 20, scale: 0.97 },
          {
            y: 0,
            scale: 1,
            duration: 0.6,
            stagger: 0.06,
            ease: "quantumOut",
            scrollTrigger: {
              trigger: grid,
              start: "top 88%",
              once: true,
            },
          }
        );
      }, grid);
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout?: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      idleId = win.requestIdleCallback(setup, { timeout: 800 });
    } else {
      timeoutId = window.setTimeout(setup, 120);
    }

    return () => {
      cancelled = true;
      if (idleId !== undefined && win.cancelIdleCallback) win.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      ctx?.revert();
    };
  }, [paused]);

  return (
    <section id="section-certifications" className="py-14 px-6 md:px-12 relative z-10">
      <ScrollReveal3D variant="depth-zoom">
        <div className="relative rounded-3xl border border-slate-900/10 dark:border-white/10 bg-white/85 dark:bg-[#080A12]/90 backdrop-blur-xl p-6 sm:p-8 surface-specular overflow-hidden">
          <BlueprintCrosshairs />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400">
              <span className="text-cyan-600 dark:text-cyan-400 font-semibold">09</span>
              <span className="w-4 h-px bg-cyan-500/50" aria-hidden="true" />
              <span>Verified Credentials &amp; Certifications</span>
            </div>
            <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              AWS · Coursera · Udemy · Google
            </span>
          </div>

          <div ref={gridRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CREDENTIALS.map((cred) => (
              <div
                key={cred.title}
                data-cred-card=""
                className="group relative p-5 rounded-2xl border border-slate-900/10 dark:border-white/10 bg-slate-900/[0.025] dark:bg-white/[0.03] hover:border-cyan-500/45 transition-all duration-300 hover:-translate-y-0.5 flex flex-col justify-between gap-3.5 overflow-hidden"
              >
                {/* Futuristic top edge light accent */}
                <span
                  className="pointer-events-none absolute inset-x-4 top-0 h-px opacity-50 group-hover:opacity-100 transition-opacity"
                  style={{
                    background: `linear-gradient(90deg, transparent, ${cred.accent}, transparent)`,
                  }}
                  aria-hidden="true"
                />

                <div className="flex items-center justify-between gap-2 font-mono text-[10px]">
                  <span
                    className="inline-flex items-center gap-1.5 uppercase tracking-wider font-semibold"
                    style={{ color: cred.accent }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: cred.accent }}
                    />
                    {cred.tag}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 tabular-nums">
                    {cred.date}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-sm sm:text-[15px] font-semibold text-zinc-950 dark:text-white leading-snug group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                    {cred.title}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1.5 font-mono">
                    {cred.issuer}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </ScrollReveal3D>
    </section>
  );
}
