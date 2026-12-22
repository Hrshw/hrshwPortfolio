"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import SpotlightCard from "@/components/ui/SpotlightCard";
import SectionHeader from "@/components/ui/SectionHeader";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import ViewportLazyMount from "@/components/ui/ViewportLazyMount";
import { detectWebGLQuality } from "@/lib/universe-motion";
import type { GitHubTelemetryResponse } from "@/app/api/github/route";

const GlobalEdgeGlobe3D = dynamic(
  () => import("@/components/3d/GlobalEdgeGlobe3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[240px] sm:h-[260px] flex items-center justify-center font-mono text-xs text-zinc-500">
        Loading 3D Edge Topology...
      </div>
    ),
  }
);

function LiveISTClock() {
  const [time, setTime] = useState<string>("--:-- IST");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTime(`${formatted} IST`);
      } catch {
        setTime("UTC+5:30");
      }
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  return <span className="tabular-nums">{time}</span>;
}

export default function AboutSection() {
  const [gh, setGh] = useState<GitHubTelemetryResponse | null>(null);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [photoStyle, setPhotoStyle] = useState<"studio" | "holo">("studio");
  const [globeEnabled, setGlobeEnabled] = useState(false);
  const [isDesktopGpu, setIsDesktopGpu] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const ok = desktop && fine && detectWebGLQuality() !== "fallback";
    const id = window.setTimeout(() => setIsDesktopGpu(ok), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/github")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: GitHubTelemetryResponse | null) => {
        if (active && data) setGh(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const copyCli = async () => {
    try {
      await navigator.clipboard.writeText("npx env-secret-lock");
      setCopiedCmd(true);
      window.dispatchEvent(new CustomEvent("portfolio-toast", { detail: "Copied: npx env-secret-lock" }));
      setTimeout(() => setCopiedCmd(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <section id="section-about" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <div>
        <SectionHeader
          index="01"
          eyebrow="Engineering Dossier"
          title="From whiteboard architecture to production AWS."
          description="I take systems end-to-end — designing the failure boundaries, writing the typed backend and interface, provisioning the cloud infrastructure as code, and instrumenting what ships."
        />

        {/* 12-Col Bento Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Highest-Resolution Portrait + Live IST Clock (4 cols) */}
          <ScrollReveal3D variant="split-left" className="lg:col-span-4">
          <SpotlightCard accent="cyan" className="h-full p-4 flex flex-col">
            <div className="relative rounded-2xl overflow-hidden aspect-[4/5] bg-zinc-950 border border-black/[0.06] dark:border-white/[0.08]">
              <Image
                src={photoStyle === "studio" ? "/rahul-hd.webp" : "/rahul-3d-holo-hd.webp"}
                alt="Rahul Singh Shekhawat"
                width={1122}
                height={1402}
                sizes="(max-width: 768px) 90vw, (max-width: 1024px) 42vw, 360px"
                loading="lazy"
                className="w-full h-full object-cover object-top hover:scale-[1.03] transition-transform duration-700"
              />

              <div className="absolute top-3 right-3 inline-flex p-0.5 rounded-full bg-black/70 backdrop-blur-md border border-white/15 font-mono text-[10px]">
                <button
                  type="button"
                  onClick={() => setPhotoStyle("studio")}
                  className={`px-2.5 py-0.5 rounded-full transition-colors ${
                    photoStyle === "studio"
                      ? "bg-white text-zinc-950 font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  Original HD
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoStyle("holo")}
                  className={`px-2.5 py-0.5 rounded-full transition-colors ${
                    photoStyle === "holo"
                      ? "bg-cyan-400 text-zinc-950 font-semibold"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  3D Rim
                </button>
              </div>

              <div className="absolute inset-x-3 bottom-3 px-3.5 py-2.5 rounded-xl bg-black/75 backdrop-blur-md border border-white/15 flex items-center justify-between text-white font-mono text-[11px]">
                <span className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  Mumbai, India
                </span>
                <LiveISTClock />
              </div>
            </div>

            <div className="mt-4 px-2 pb-1 flex items-center justify-between text-xs font-mono text-zinc-500">
              <span>ap-south-1 · Remote Ready</span>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event("open-terminal-drawer"))}
                className="text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4"
              >
                Open Shell (~)
              </button>
            </div>
          </SpotlightCard>
          </ScrollReveal3D>

          {/* Narrative + Engineering Principles (8 cols) — 100% Verbatim Preserved */}
          <ScrollReveal3D variant="split-right" className="lg:col-span-8">
          <div className="h-full flex flex-col gap-6">
            <SpotlightCard accent="cyan" className="p-7 sm:p-8 flex-1">
              <div className="space-y-4 text-base sm:text-[17px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                <p>
                  I&apos;m{" "}
                  <strong className="text-zinc-950 dark:text-white font-semibold">
                    Rahul Singh Shekhawat
                  </strong>
                  , a Cloud &amp; Full-Stack Engineer focused on event-driven AWS systems, high-throughput Node.js services, and production AI observability.
                </p>
                <p>
                  My work sits at the boundary where software meets infrastructure: keeping ingestion decoupled from processing with queues, turning silent LLM reasoning failures into inspectable trace trees, and treating cloud spend as a continuous engineering metric rather than a quarterly surprise.
                </p>
                <p className="font-mono text-xs sm:text-[13px] text-zinc-800 dark:text-zinc-200 pt-2 border-t border-black/[0.06] dark:border-white/[0.06]">
                  &ldquo;Engineering is about understanding failure modes early, solving meaningful problems, and shipping systems people can rely on.&rdquo;
                </p>
              </div>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    title: "Infrastructure as Code",
                    body: "Reproducible AWS CDK & Serverless stacks deployed via CI — never hand-clicked consoles.",
                  },
                  {
                    title: "Observability by Default",
                    body: "Structured spans, moving Z-score baselines, and circuit breakers designed in from day one.",
                  },
                  {
                    title: "Typed End-to-End",
                    body: "Shared TypeScript contracts paired with strict runtime validation and zero-trust boundaries.",
                  },
                  {
                    title: "FinOps Discipline",
                    body: "Every architectural choice weighed against latency, failure blast radius, and cloud bill.",
                  },
                ].map((pillar) => (
                  <div
                    key={pillar.title}
                    className="p-4 rounded-2xl bg-black/[0.025] dark:bg-white/[0.025] border border-black/[0.05] dark:border-white/[0.06]"
                  >
                    <div className="font-display text-sm font-semibold text-zinc-950 dark:text-white">
                      {pillar.title}
                    </div>
                    <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {pillar.body}
                    </p>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
          </ScrollReveal3D>

          {/* 3D Global Edge Deployment Globe (5 cols) */}
          <ScrollReveal3D variant="split-left" className="lg:col-span-5">
          <SpotlightCard accent="emerald" className="h-full p-6 flex flex-col justify-between overflow-hidden">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-emerald-600 dark:text-emerald-400">
                  Global Cloud Footprint
                </div>
                <h3 className="font-display text-lg font-bold text-zinc-950 dark:text-white mt-0.5">
                  Building from India, Deploying Worldwide
                </h3>
              </div>
            </div>

            <div className="my-1">
              {isDesktopGpu || globeEnabled ? (
                <ViewportLazyMount
                  fallback={
                    <div className="w-full h-[245px] sm:h-[270px] flex items-center justify-center">
                      <div className="w-40 h-40 rounded-full border border-cyan-500/30 bg-gradient-to-br from-cyan-500/15 to-emerald-500/10 flex items-center justify-center font-mono text-[10px] text-cyan-600 dark:text-cyan-400">
                        ap-south-1 → 6 Regions
                      </div>
                    </div>
                  }
                >
                  <GlobalEdgeGlobe3D />
                </ViewportLazyMount>
              ) : (
                <div className="w-full h-[220px] flex flex-col items-center justify-center gap-3">
                  <div className="relative w-36 h-36 rounded-full border border-cyan-500/35 bg-[radial-gradient(circle_at_35%_30%,rgba(34,211,238,0.28),rgba(16,185,129,0.12)_55%,rgba(7,17,31,0.92)_100%)] flex items-center justify-center text-center p-3">
                    <span className="font-mono text-[10px] text-cyan-200 leading-snug">
                      ap-south-1
                      <br />→ 6 AWS Regions
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setGlobeEnabled(true)}
                    className="px-3.5 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-mono text-[11px] font-semibold"
                  >
                    Load Interactive 3D Globe
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.06] font-mono text-[10px] text-zinc-500">
              <span>Origin: Mumbai (ap-south-1)</span>
              <span className="text-cyan-600 dark:text-cyan-400">
                us-east-1 · eu-central-1 · ap-southeast-1
              </span>
            </div>
          </SpotlightCard>
          </ScrollReveal3D>

          {/* Real Live GitHub Telemetry & Open Source Spotlight (7 cols) */}
          <ScrollReveal3D variant="split-right" className="lg:col-span-7">
          <SpotlightCard accent="amber" className="h-full p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    GitHub Telemetry · @Hrshw
                    {gh?.source === "live" && (
                      <span className="text-emerald-600 dark:text-emerald-400">(LIVE)</span>
                    )}
                  </div>
                  <h3 className="font-display text-xl font-bold text-zinc-950 dark:text-white mt-1">
                    Open Source &amp; Recent Repositories
                  </h3>
                </div>

                <div className="flex items-center gap-4 font-mono text-xs">
                  <div className="text-right">
                    <div className="text-zinc-950 dark:text-white font-bold tabular-nums">
                      1,200+
                    </div>
                    <div className="text-[10px] text-zinc-500">12m commits</div>
                  </div>
                  {gh && (
                    <div className="text-right pl-4 border-l border-black/10 dark:border-white/10">
                      <div className="text-zinc-950 dark:text-white font-bold tabular-nums">
                        {gh.publicRepos}
                      </div>
                      <div className="text-[10px] text-zinc-500">public repos</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Live / Recent Repos List */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(gh?.recentRepos ?? []).slice(0, 3).map((repo) => (
                  <a
                    key={repo.name}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group p-3.5 rounded-2xl bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.07] hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="font-mono text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 truncate">
                        {repo.name}
                      </div>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                        {repo.description || "Production code & engineering tooling."}
                      </p>
                    </div>
                    <div className="flex items-center justify-between font-mono text-[10px] text-zinc-500">
                      <span>{repo.language || "TypeScript"}</span>
                      <span>↗</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* Featured NPM CLI Copy Card */}
            <div className="p-4 sm:p-5 rounded-2xl bg-zinc-950 text-zinc-100 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-amber-400">
                    Featured Open Source · npm CLI
                  </span>
                </div>
                <a
                  href="https://github.com/Hrshw/env-secret-lock"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-display text-base font-semibold hover:text-cyan-400 transition-colors"
                >
                  Hrshw/env-secret-lock
                </a>
                <p className="text-xs text-zinc-400 mt-0.5">
                  AES-256-GCM local secret vault + Git pre-commit leak protection.
                </p>
              </div>

              <button
                type="button"
                onClick={copyCli}
                className="shrink-0 inline-flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.12] border border-white/10 font-mono text-xs text-cyan-300 transition-colors"
              >
                <span>$ npx env-secret-lock</span>
                <span className="text-[10px] text-zinc-400">{copiedCmd ? "✓" : "Copy"}</span>
              </button>
            </div>
          </SpotlightCard>
          </ScrollReveal3D>
        </div>
      </div>
    </section>
  );
}
