"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import SpotlightCard from "@/components/ui/SpotlightCard";
import SectionHeader from "@/components/ui/SectionHeader";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { ensureGsapPlugins, gsap, gsapScrollTo } from "@/lib/gsap-plugins";
import { onFirstScrollInteraction, useUniverseMotionPaused } from "@/lib/universe-motion";
import {
  NowversePipelineDemo,
  ObservyzeTraceDemo,
  PulseGuardWaveformDemo,
  SubTrackHubFinOpsDemo,
  EnvSecretLockCliDemo,
} from "@/components/projects/ProjectDemos";
import type { ArchSystemId } from "@/components/3d/architecture-data";

interface FlagshipProject {
  id: string;
  title: string;
  category: string;
  metricBadge: string;
  description: string;
  tech: string[];
  accent: "cyan" | "emerald" | "violet" | "amber";
  colSpan: string;
  liveUrl?: string;
  liveLabel?: string;
  repoUrl?: string;
  insightLink: string;
  insightLabel: string;
  archTab?: ArchSystemId;
  demo: React.ReactNode;
}

const FLAGSHIP_PROJECTS: FlagshipProject[] = [
  {
    id: "nowverse",
    title: "Nowverse",
    category: "Config-Driven AI Intelligence Engine & Studio",
    metricBadge: "2-file niches · 15 gates · 98 tests",
    description:
      "Provider-independent data and AI pipeline turning live public feeds (Blockchain & Crypto, Sports, Movies & TV) into validated structured briefs and English/Hindi/Hinglish Studio scripts. Numbers are computed deterministically in code before LLM synthesis; adding a new niche requires only configs/<niche>.yaml and prompts/<niche>.md with zero edits to src/engine/core/.",
    tech: ["Next.js 15", "TypeScript", "Ajv Schema", "Multi-LLM Circuit Breaker", "15 Validation Gates", "PostgreSQL + RLS", "Polar"],
    accent: "cyan",
    colSpan: "lg:col-span-12",
    liveUrl: "https://nowverse.rahulshekhawat.dev",
    liveLabel: "nowverse.rahulshekhawat.dev",
    repoUrl: "https://github.com/Hrshw/nowverse",
    insightLink: "/insights/nowverse-config-driven-ai-intelligence-engine",
    insightLabel: "Nowverse 15-gate engine",
    archTab: "nowverse",
    demo: <NowversePipelineDemo />,
  },
  {
    id: "observyze",
    title: "Observyze",
    category: "AI Observability (Early Access)",
    metricBadge: "2M+ traces/mo · -70% debug time",
    description:
      "Early-access AI observability and runtime-control platform with local in-memory SDK redaction of configured PII fields (emails, API keys, SSNs, card numbers), optional direct-to-provider routing, and a 4-layer hybrid hallucination evaluator.",
    tech: ["Next.js", "Node.js", "GCP Cloud Run", "MongoDB Atlas", "DynamoDB", "SDK PII Redaction"],
    accent: "cyan",
    colSpan: "lg:col-span-7",
    liveUrl: "https://observyze.com",
    liveLabel: "observyze.com",
    insightLink: "/insights/observyze-llm-pipeline-audit",
    insightLabel: "How Observyze redacts PII",
    archTab: "observyze",
    demo: <ObservyzeTraceDemo />,
  },
  {
    id: "pulseguard",
    title: "PulseGuard",
    category: "Event-Driven Monitoring Engine",
    metricBadge: "500+ endpoints · 99.9% checks",
    description:
      "Real-time uptime, DNS, and SSL/TLS inspection engine built on AWS ECS Fargate, BullMQ, and TimescaleDB. Eliminated libuv thread bottlenecks via async UDP DNS resolution and moving Z-score jitter filtering.",
    tech: ["Node.js", "AWS ECS Fargate", "BullMQ / Redis", "TimescaleDB"],
    accent: "emerald",
    colSpan: "lg:col-span-5",
    insightLink: "/insights/pulseguard-realtime-monitoring-anomalies",
    insightLabel: "PulseGuard DNS & TLS design",
    archTab: "pulseguard",
    demo: <PulseGuardWaveformDemo />,
  },
  {
    id: "subtrackhub",
    title: "SubTrackHub",
    category: "Multi-Cloud FinOps Analyzer",
    metricBadge: "35% staging pilot cut",
    description:
      "Aggregates multi-cloud billing & utilization signals across AWS, Azure, and GCP, synthesizing safe, rollback-ready cleanup recommendations via Gemini models to eliminate idle cloud waste.",
    tech: ["Node.js", "React", "MongoDB", "Gemini AI", "AWS Cost Explorer"],
    accent: "violet",
    colSpan: "lg:col-span-5",
    insightLink: "/insights/subtrackhub-cloud-cost-optimization",
    insightLabel: "SubTrackHub EC2 & EBS cleanup",
    archTab: "subtrackhub",
    demo: <SubTrackHubFinOpsDemo />,
  },
  {
    id: "env-secret-lock",
    title: "env-secret-lock",
    category: "Open-Source Cryptography CLI",
    metricBadge: "AES-256-GCM · 5+ eng teams",
    description:
      "Local-first developer environment secret manager published on npm. Combines PBKDF2 key derivation, AES-256-GCM authenticated encryption, in-memory process injection, and Git pre-commit leak guards.",
    tech: ["Node.js CLI", "AES-256-GCM", "PBKDF2", "Git Hooks", "npm"],
    accent: "amber",
    colSpan: "lg:col-span-7",
    liveUrl: "https://github.com/Hrshw/env-secret-lock",
    liveLabel: "GitHub / npm",
    insightLink: "/insights/env-secret-lock-cryptography",
    insightLabel: "AES-256-GCM CLI cryptography",
    demo: <EnvSecretLockCliDemo />,
  },
];

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || paused) return;

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const setup = () => {
      if (cancelled || !sectionRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
        const badges = gsap.utils.toArray<HTMLElement>("[data-gsap-metric]", root);
        badges.forEach((badge) => {
          const original = badge.dataset.gsapMetric || badge.textContent || "";
          gsap.fromTo(
            badge,
            { opacity: 0.7 },
            {
              opacity: 1,
              duration: 0.85,
              scrambleText: {
                text: original,
                chars: "0123456789+%-./ms",
                speed: 0.55,
                revealDelay: 0.08,
              },
              ease: "none",
              scrollTrigger: {
                trigger: badge,
                start: "top 88%",
                once: true,
              },
            }
          );
        });
      }, root);
    };

    const unsubscribe = onFirstScrollInteraction(setup);

    return () => {
      cancelled = true;
      unsubscribe();
      ctx?.revert();
    };
  }, [paused]);

  const jumpToArchitecture = (tab: ArchSystemId) => {
    window.dispatchEvent(new CustomEvent("select-architecture-tab", { detail: tab }));
    gsapScrollTo("#section-system-design", { offsetY: 64, duration: 1.05 });
  };

  return (
    <section ref={sectionRef} id="section-projects" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <div>
        <SectionHeader
          index="03"
          eyebrow="Selected Systems"
          title="Production builds & interactive proofs."
          description="Five flagship systems and open-source tools engineered for evidence grounding, observability, and cost discipline."
          action={
            <a
              href="https://github.com/Hrshw"
              target="_blank"
              rel="me noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              <span>All repos on GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          }
        />

        {/* Flagship 12-Col Bento Grid with GSAP scroll-scrubbed spatial convergence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {FLAGSHIP_PROJECTS.map((project, idx) => (
            <ScrollReveal3D
              key={project.id}
              variant={idx % 2 === 0 ? "split-left" : "split-right"}
              className={project.colSpan}
            >
              <SpotlightCard accent={project.accent} as="article" tilt className="h-full p-6 sm:p-8">
                <div className="h-full flex flex-col gap-6">
                  {/* Top metadata row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                      {project.category}
                    </span>
                    <span
                      data-gsap-metric={project.metricBadge}
                      className="px-2.5 py-1 rounded-full font-mono text-[10px] font-medium bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.07] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 tabular-nums"
                    >
                      {project.metricBadge}
                    </span>
                  </div>

                  {/* Title + Copy */}
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
                        {project.liveUrl ? (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors inline-flex items-center gap-2"
                          >
                            {project.title}
                            <svg className="w-4 h-4 -rotate-45 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                            </svg>
                          </a>
                        ) : (
                          project.title
                        )}
                      </h3>
                    </div>

                    <p className="mt-3 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  {/* Interactive Micro-Demo */}
                  <div className="mt-auto">{project.demo}</div>

                  {/* Action bar + Stack */}
                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-full text-[11px] font-mono bg-black/[0.035] dark:bg-white/[0.045] border border-black/[0.06] dark:border-white/[0.07] text-zinc-600 dark:text-zinc-400"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {project.repoUrl && (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                        >
                          GitHub ↗
                        </a>
                      )}
                      {project.archTab && (
                        <button
                          type="button"
                          onClick={() => jumpToArchitecture(project.archTab!)}
                          className="text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                        >
                          3D Topology ↓
                        </button>
                      )}
                      <Link
                        href={project.insightLink}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-cyan-600 dark:hover:bg-cyan-300 transition-colors whitespace-nowrap"
                      >
                        <span>{project.insightLabel}</span>
                        <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </ScrollReveal3D>
          ))}
        </div>

        {/* Additional Builds Compact Strip */}
        <ScrollReveal3D variant="tilt-up" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <SpotlightCard accent="emerald" className="p-5 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  Additional Build · Media Pipeline
                </div>
                <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1">
                  VidVerbalize
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1.5 leading-relaxed">
                  Automated pipeline transforming long-form YouTube videos into captioned short clips using AI transcription and highlight extraction.
                </p>
              </div>
              <span className="shrink-0 font-mono text-[10px] px-2.5 py-1 rounded-full bg-black/[0.04] dark:bg-white/[0.05] text-zinc-500">
                Node.js · AI APIs
              </span>
            </div>
          </SpotlightCard>

          <SpotlightCard accent="cyan" className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-4 h-full">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-cyan-600 dark:text-cyan-400">
                  Open Source · Linux Kernel &amp; Tooling
                </div>
                <h3 className="font-display text-lg font-semibold text-zinc-950 dark:text-white mt-1">
                  rtl8852be-bt-coex-fix &amp; cloud templates
                </h3>
                <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                  Explore the Realtek RTL8852BE `rtw89` DKMS coexistence patch, CDK modules, and CLIs on GitHub.
                </p>
              </div>
              <Link
                href="/insights/rtl8852be-2ghz-wifi-bluetooth-coexistence-rtw89"
                className="shrink-0 px-4 py-2 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-800 dark:text-zinc-200 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                RTL8852BE rtw89 teardown →
              </Link>
            </div>
          </SpotlightCard>
          </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
