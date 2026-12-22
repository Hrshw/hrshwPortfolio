"use client";

import React, { useEffect, useRef } from "react";
import SectionHeader from "@/components/ui/SectionHeader";
import SpotlightCard from "@/components/ui/SpotlightCard";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

const EXPERIENCES = [
  {
    role: "Full-Stack Developer",
    company: "Envint Services LLP",
    period: "Nov 2023 — Present",
    current: true,
    impact: [
      "CapitaLens · 48+ Models & AWS KMS",
      "ADD · 100 Docs for $0.064 GPU",
      "Visual CMS · 168 URLs",
      "-30% AWS CI/CD Cycles",
    ],
    description:
      "Backend, AI & Security Lead across CapitaLens (multi-tenant ESG & GHG Scope 1–3, Gemini SmartCapture AI, AWS KMS AES-256-GCM, SAML 2.0/OIDC SSO, 37/37 security audit findings fixed), ADD (polyglot FastAPI + Qwen 2.5 7B multilingual ESDD pipeline on RunPod GPU & GCP Cloud Run), and Envint's Next.js 16 + Drizzle/Neon Visual Studio CMS.",
    stack: [
      "Node.js",
      "Python (FastAPI)",
      "Qwen 2.5 7B / Gemini",
      "AWS KMS / CodePipeline",
      "GCP Cloud Run & Vision",
      "Next.js 16",
      "MongoDB Vector & Neon Postgres",
      "Redis & Socket.IO",
    ],
  },
  {
    role: "Software Engineer Intern",
    company: "Finquant Technologies Pvt Ltd",
    period: "Aug 2023 — Sep 2023",
    impact: ["100+ Bugs Resolved", "Cross-Platform Mobile App"],
    description:
      "Built interactive web interfaces with ASP.NET, C#, and JavaScript, systematically resolving 100+ production bugs to harden platform stability. Delivered a cross-platform jewelry marketplace mobile app using React Native.",
    stack: ["React Native", "Node.js", "JavaScript", "ASP.NET", "C#"],
  },
  {
    role: "Full-Stack Web Developer Intern",
    company: "PIEDS BITS Pilani — DEDSO",
    period: "2023",
    impact: ["Backend Rebuild", "Dynamic Multi-Form Workflows"],
    description:
      "Rebuilt core backend services for an event management platform and engineered dynamic multi-step form submission workflows backed by MongoDB.",
    stack: ["Node.js", "Express.js", "JavaScript", "MongoDB", "REST APIs"],
  },
  {
    role: "Backend Developer Intern",
    company: "PIEDS BITS Pilani — DreamSync",
    period: "2023",
    impact: ["150+ Pre-Signed S3 URLs/day", "Serverless Media Pipeline"],
    description:
      "Engineered a secure, serverless media storage service on AWS S3, AWS Lambda, and REST APIs issuing 150+ time-bound pre-signed URLs daily for private media delivery.",
    stack: ["AWS S3", "AWS Lambda", "REST APIs", "IAM"],
  },
  {
    role: "Independent Full-Stack Engineer",
    company: "Client Engineering",
    period: "2022 — 2024",
    impact: ["10+ Production Web Apps", "End-to-End Delivery"],
    description:
      "Shipped production web applications for 10+ clients using Node.js, React, and MongoDB — spanning transport booking platforms, JWT-secured referral engines, and cloud deployments.",
    stack: ["React", "Node.js", "MongoDB", "JWT", "AWS"],
  },
];

const EDUCATION = [
  {
    degree: "Bachelor of Science in Computer Science",
    school: "Birla Institute of Technology & Science, Pilani",
    year: "2026",
  },
  {
    degree: "Advanced Diploma in Computer Programming (ADCP)",
    school: "Rajeev Gandhi Computer Saksharta Mission, Satnali",
    year: "2021",
  },
];

export default function ExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const railBeamRef = useRef<SVGPathElement>(null);
  const cometRef = useRef<SVGGElement>(null);
  const dotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const container = containerRef.current;
    const beam = railBeamRef.current;
    const comet = cometRef.current;
    if (!container || !beam) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      gsap.set(beam, { clearProps: "all" });
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const setup = () => {
      if (cancelled || !containerRef.current || !railBeamRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
        gsap.set(beam, { drawSVG: "0%" });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: "top 72%",
            end: "bottom 68%",
            scrub: 0.45,
          },
        });

        tl.to(beam, { drawSVG: "100%", ease: "none", duration: 1 }, 0);

        if (comet) {
          tl.to(
            comet,
            {
              motionPath: {
                path: beam,
                align: beam,
                alignOrigin: [0.5, 0.5],
              },
              ease: "none",
              duration: 1,
            },
            0
          );
        }

        dotRefs.current.forEach((dot) => {
          if (!dot) return;
          gsap.fromTo(
            dot,
            { scale: 0.78 },
            {
              scale: 1,
              backgroundColor: "#22d3ee",
              boxShadow: "0 0 14px rgba(34,211,238,0.85)",
              duration: 0.45,
              ease: "kineticSnap",
              scrollTrigger: {
                trigger: dot,
                start: "top 72%",
                toggleActions: "play none none reverse",
              },
            }
          );
        });
      }, container);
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
    <section id="section-experience" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <div>
        <SectionHeader
          index="05"
          eyebrow="Career Timeline"
          title="Engineering track record."
          description="Hands-on software engineering across startups, university incubators, and production cloud systems."
          action={
            <a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              <span>Download Resume PDF</span>
              <span aria-hidden="true">↗</span>
            </a>
          }
        />

        <div ref={containerRef} className="relative pl-7 sm:pl-12">
          {/* GSAP DrawSVG + MotionPath Vertical Telemetry Conduit */}
          <svg
            viewBox="0 0 12 1000"
            preserveAspectRatio="none"
            className="pointer-events-none absolute left-[6px] sm:left-[10px] top-3 bottom-3 w-[12px] h-[calc(100%-24px)] overflow-visible"
            aria-hidden="true"
          >
            <line
              x1="6"
              y1="0"
              x2="6"
              y2="1000"
              stroke="currentColor"
              className="text-black/10 dark:text-white/10"
              strokeWidth="1.2"
            />
            <path
              ref={railBeamRef}
              d="M 6 0 L 6 1000"
              fill="none"
              stroke="url(#expRailGrad)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <g ref={cometRef}>
              <circle cx="6" cy="0" r="6" fill="rgba(34,211,238,0.28)" />
              <circle cx="6" cy="0" r="3" fill="#22d3ee" />
            </g>
            <defs>
              <linearGradient id="expRailGrad" x1="0" y1="0" x2="0" y2="1000" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="50%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#10b981" />
              </linearGradient>
            </defs>
          </svg>

          <div className="space-y-6">
            {EXPERIENCES.map((exp, idx) => (
              <div
                key={`${exp.company}-${idx}`}
                className="relative"
              >
                <div
                  ref={(el) => {
                    dotRefs.current[idx] = el;
                  }}
                  className={`absolute -left-[22px] sm:-left-[38px] top-7 w-3 h-3 rounded-full ring-4 ring-[var(--surface-canvas)] ${
                    exp.current
                      ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                      : "bg-zinc-400 dark:bg-zinc-600"
                  }`}
                  aria-hidden="true"
                />

                <ScrollReveal3D variant="tilt-up">
                <SpotlightCard accent={exp.current ? "cyan" : "emerald"} className="p-6 sm:p-7">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                          {exp.role}
                        </h3>
                        {exp.current && (
                          <span className="px-2 py-0.5 rounded-full font-mono text-[10px] uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-medium text-zinc-600 dark:text-zinc-300 mt-0.5">
                        {exp.company}
                      </p>
                    </div>

                    <span className="shrink-0 font-mono text-xs text-zinc-500 uppercase tracking-wider">
                      {exp.period}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {exp.impact.map((badge) => (
                      <span
                        key={badge}
                        className="px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium bg-cyan-500/[0.08] dark:bg-cyan-400/[0.09] text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-3xl">
                    {exp.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full font-mono text-[11px] bg-black/[0.035] dark:bg-white/[0.045] text-zinc-600 dark:text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
                </ScrollReveal3D>
              </div>
            ))}
          </div>
        </div>

        {/* Education Strip from Dec 2026 Resume */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          {EDUCATION.map((edu, idx) => (
            <ScrollReveal3D key={edu.degree} variant={idx === 0 ? "split-left" : "split-right"}>
            <SpotlightCard accent="violet" tilt className="h-full p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-400">
                    Education
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-zinc-950 dark:text-white mt-1">
                    {edu.degree}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    {edu.school}
                  </p>
                </div>
                <span className="shrink-0 font-mono text-xs font-semibold text-zinc-500 tabular-nums">
                  {edu.year}
                </span>
              </div>
            </SpotlightCard>
            </ScrollReveal3D>
          ))}
        </div>
      </div>
    </section>
  );
}
