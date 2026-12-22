"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ensureGsapPlugins,
  gsap,
  gsapScrollTo,
  ScrollTrigger,
} from "@/lib/gsap-plugins";
import SpotlightCard from "@/components/ui/SpotlightCard";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import { onFirstScrollInteraction, useUniverseMotionPaused } from "@/lib/universe-motion";
import type { ArchSystemId } from "@/components/3d/architecture-data";

interface SchematicNode {
  code: string;
  title: string;
  sub: string;
}

interface EnterpriseDeckItem {
  id: string;
  index: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  role: string;
  accent: "cyan" | "violet" | "emerald" | "amber";
  colorHex: string;
  secondaryHex: string;
  archTab?: ArchSystemId;
  metrics: { value: string; label: string }[];
  bullets: string[];
  nodes: [SchematicNode, SchematicNode, SchematicNode, SchematicNode];
  stack: string[];
}

const ENTERPRISE_DECK: EnterpriseDeckItem[] = [
  {
    id: "capitalens",
    index: "01",
    shortLabel: "CapitaLens",
    title: "CapitaLens",
    subtitle: "Enterprise ESG & Investor Reporting Platform",
    role: "Backend, AI & Security Lead · Envint Services LLP",
    accent: "cyan",
    colorHex: "#22d3ee",
    secondaryHex: "#10b981",
    archTab: "capitalens",
    metrics: [
      { value: "48+ / 75+", label: "Models & Services" },
      { value: "37 / 37", label: "Audit Vulns Fixed" },
      { value: "151 / 151", label: "Jest Security Tests" },
      { value: "0 CVEs", label: "High/Crit Frontend" },
    ],
    bullets: [
      "Architected multi-tenant backend services (48+ Mongoose models, 75+ domain services) for Investor–Fund–Portfolio–LP hierarchies, SFDR, BRSR/ISSB/AIMM frameworks, ESAP, and a GHG Scope 1–3 emissions engine with emission-factor versioning.",
      "Built SmartCapture AI (PDF/DOCX/Excel batch KPI extraction) & AI Portfolio Analyst on Google Gemini with model tiering, prefix/context caching, batch embeddings, structured JSON repair, Redis AI cache & MongoDB Atlas Vector Search RAG.",
      "Engineered tenant-aware Redis cache-aside (distributed stampede locking, Pub/Sub invalidation), Socket.IO real-time collaboration, and a thrice-daily scheduled KPI digest dispatcher with atomic batch claiming.",
      "Implemented per-tenant AWS KMS AES-256-GCM envelope encryption, RSA/AES transit encryption, TOTP 2FA/MFA, SAML 2.0 & OIDC SSO with RBAC, and led a 4-phase OWASP security audit fixing 37 findings (10/10 Critical, 15/15 High) + SheetJS replacement.",
    ],
    nodes: [
      { code: "AUTH-01", title: "SAML 2.0 / OIDC SSO", sub: "TOTP 2FA · RBAC · RSA/AES" },
      { code: "AI-02", title: "SmartCapture Gemini", sub: "Prefix Cache · Atlas Vector RAG" },
      { code: "MESH-03", title: "Tenant Redis & Socket.IO", sub: "Stampede Lock · Pub/Sub" },
      { code: "KMS-04", title: "AWS KMS Envelope Vault", sub: "Per-Tenant AES-256-GCM" },
    ],
    stack: [
      "Node.js",
      "Express",
      "MongoDB Vector",
      "Redis Pub/Sub",
      "Socket.IO",
      "AWS KMS · S3 · SES",
      "Google Gemini",
      "SAML 2.0 / OIDC",
      "React 19",
      "Jest",
    ],
  },
  {
    id: "add-esdd",
    index: "02",
    shortLabel: "ADD AI",
    title: "ADD — Automated Due Diligence",
    subtitle: "AI-Powered Multilingual ESDD Platform",
    role: "Backend & AI Architect · Envint Services LLP",
    accent: "violet",
    colorHex: "#a78bfa",
    secondaryHex: "#22d3ee",
    archTab: "add-esdd",
    metrics: [
      { value: "100 Docs", label: "End-to-End Run" },
      { value: "$0.064", label: "Total (~$0.0006/doc)" },
      { value: "~61s / ~73s", label: "OCR & Extraction" },
      { value: "4 Langs", label: "EN · HI · MR · KN" },
    ],
    bullets: [
      "Architected polyglot microservices combining a Node.js/Express API, Python FastAPI AI service, and containerized Qwen 2.5 7B inference (RunPod Serverless GPU & Ollama on GCP Cloud Run), Google Drive connectors, AWS S3/SES, and a React 19 PWA on Firebase Hosting.",
      "Built a multilingual AI document review & gap analysis pipeline across English, Hindi, Marathi, and Kannada using batched GCP Cloud Vision OCR, Google Cloud Translation v3 (SHA-256 L1/L2 Redis cache + $0 English fast-path), AI4Bharat IndicXlit, and cross-facility bleed/conflict guards (CTO vs. CTE).",
      "Scaled concurrent multi-user extraction with Redis semaphores, Socket.IO Redis adapter live progress streaming, cooperative pause/stop controls, IP-stripped exports, and per-job compute cost tracking — benchmarked at 100 docs end-to-end (~61s OCR/mapping, ~73s deep extraction) for $0.064 total GPU cost.",
    ],
    nodes: [
      { code: "PWA-01", title: "React 19 PWA + Drive", sub: "Cooperative Pause/Stop · S3" },
      { code: "OCR-02", title: "GCP Vision & Translate v3", sub: "EN/HI/MR/KN · SHA-256 Cache" },
      { code: "GPU-03", title: "FastAPI + Qwen 2.5 7B", sub: "RunPod GPU & GCP Cloud Run" },
      { code: "GRD-04", title: "Facility Bleed Guards", sub: "CTO vs CTE · $0.0006/doc" },
    ],
    stack: [
      "Node.js",
      "Python FastAPI",
      "Qwen 2.5 7B",
      "RunPod GPU / Ollama",
      "GCP Cloud Run · Vision · Translate",
      "Redis Semaphores",
      "Socket.IO",
      "MongoDB",
      "React 19 PWA",
    ],
  },
  {
    id: "envint-cms",
    index: "03",
    shortLabel: "Visual CMS",
    title: "Envint Web & Visual Studio CMS",
    subtitle: "Full-Stack Monorepo, Page Builder & GEO Command Center",
    role: "Sole Full-Stack Developer · Envint Services LLP",
    accent: "emerald",
    colorHex: "#10b981",
    secondaryHex: "#38bdf8",
    metrics: [
      { value: "~168 URLs", label: "Migrated w/ Parity" },
      { value: "0 Redeploys", label: "On-Demand ISR" },
      { value: "Next.js 16", label: "React 19 + Drizzle" },
      { value: "SEO / GEO", label: "AI Bot Telemetry" },
    ],
    bullets: [
      "Architected a full-stack pnpm monorepo (public site, v2 redesign, custom CMS) and migrated ~168 production URLs to a DB-backed CMS with automated visual/route parity checks, zero-redeploy on-demand revalidation, GA4 Consent Mode v2, llms.txt, and AI bot crawl tracking.",
      "Built a custom drag-and-drop Visual Studio page builder (@dnd-kit) with live preview, reusable data-bound templates, draft/published snapshots, revision history, S3 presigned media library, and a Leads & Inquiries pipeline.",
      "Developed a First-Party Analytics & AI Mentions engine (self-healing telemetry, Neon auto-rollup, funnels, PDF export, LinkedIn/UTM attribution) and an SEO/AEO/GEO Command Center with live HTTP audits, GSC/Bing integrations, and AI briefings.",
    ],
    nodes: [
      { code: "EDGE-01", title: "Next.js 16 App Router", sub: "~168 DB Routes · On-Demand ISR" },
      { code: "BLDR-02", title: "@dnd-kit Visual Studio", sub: "Live Preview · Snapshots · S3" },
      { code: "GEO-03", title: "AI Mentions & Analytics", sub: "llms.txt · GSC/Bing · Funnels" },
      { code: "DATA-04", title: "Neon Postgres + Drizzle", sub: "Upstash Redis · Clerk Auth" },
    ],
    stack: [
      "Next.js 16",
      "React 19",
      "TypeScript",
      "Tailwind v4",
      "Drizzle ORM",
      "Neon Postgres",
      "Upstash Redis",
      "AWS S3",
      "Clerk",
      "@dnd-kit",
    ],
  },
  {
    id: "cloud-ops",
    index: "04",
    shortLabel: "Cloud Ops",
    title: "Cloud Infrastructure & Data Ops",
    subtitle: "Cross-Product AWS & GCP Automation & Analytics",
    role: "AWS & GCP Operations · Envint Services LLP",
    accent: "amber",
    colorHex: "#f59e0b",
    secondaryHex: "#22d3ee",
    metrics: [
      { value: "-30%", label: "CI/CD Release Cycles" },
      { value: "+15%", label: "DynamoDB Speed" },
      { value: "AWS + GCP", label: "Multi-Cloud Ops" },
      { value: "BI & Ops", label: "Athena & QuickSight" },
    ],
    bullets: [
      "Built automated AWS CI/CD pipelines (CodePipeline, CodeBuild, CodeDeploy, PM2) cutting release cycles by 30% across production services.",
      "Optimized DynamoDB data models and secondary indexing for 15% faster retrieval under production query loads.",
      "Containerized polyglot workloads with Docker on GCP Cloud Run and operated production AWS analytics and observability pipelines across EC2, S3, Lambda, IAM, CloudWatch, Athena, and QuickSight.",
    ],
    nodes: [
      { code: "CICD-01", title: "AWS CodePipeline", sub: "CodeBuild · CodeDeploy · -30%" },
      { code: "CNTR-02", title: "Docker & Cloud Run", sub: "Serverless Containers · PM2" },
      { code: "DYN-03", title: "DynamoDB Indexing", sub: "+15% Faster Query Retrieval" },
      { code: "DATA-04", title: "Athena & QuickSight", sub: "CloudWatch · S3 Data Lake" },
    ],
    stack: [
      "AWS CodePipeline",
      "CodeBuild / CodeDeploy",
      "EC2 · S3 · Lambda · IAM",
      "DynamoDB",
      "Athena & QuickSight",
      "CloudWatch",
      "Docker",
      "GCP Cloud Run",
      "PM2",
    ],
  },
];

function FuturisticPipelineSchematic({ item }: { item: EnterpriseDeckItem }) {
  return (
    <div className="relative rounded-2xl p-4 sm:p-5 bg-[#060810] text-white border border-white/10 overflow-hidden shrink-0">
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 flex items-center justify-between gap-2 mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ backgroundColor: item.colorHex }}
          />
          <span>RUNTIME PIPELINE · {item.id.toUpperCase()}</span>
        </span>
        <span style={{ color: item.colorHex }}>TELEMETRY NOMINAL</span>
      </div>

      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3">
        {item.nodes.map((node, i) => (
          <div
            key={node.code}
            data-pipeline-node={item.id}
            className="relative rounded-xl px-3.5 py-3 bg-white/[0.04] border border-white/10 hover:border-cyan-400/45 transition-colors flex flex-col justify-between gap-1"
          >
            <div className="flex items-center justify-between font-mono text-[9px] tracking-widest text-zinc-400">
              <span style={{ color: i % 2 === 0 ? item.colorHex : item.secondaryHex }}>
                {node.code}
              </span>
              <span>0{i + 1}</span>
            </div>
            <div className="font-display text-xs sm:text-[13px] font-semibold text-white leading-snug">
              {node.title}
            </div>
            <div className="font-mono text-[10px] text-zinc-400 leading-tight">
              {node.sub}
            </div>
            {i < 3 && (
              <span
                className="hidden sm:block pointer-events-none absolute -right-2.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full z-20"
                style={{
                  backgroundColor: item.colorHex,
                  boxShadow: `0 0 10px ${item.colorHex}`,
                }}
                aria-hidden="true"
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Strict 100vh-Fitted Pinned Horizontal Theater (pedagogiaparma.it Section 02 choreography).
 * Guaranteed zero bottom clipping on 720p–1440p laptops: compact top bar + bounded middle deck
 * + live ScrollTrigger-drawn 3-color SVG trajectory wave across the bottom!
 */
export default function EnterpriseWorkShowcase() {
  const outerSectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const wavePathRef = useRef<SVGPathElement>(null);
  const sparkOrbRef = useRef<SVGGElement>(null);
  const mobileWavePathRef = useRef<SVGPathElement>(null);
  const mobileSparkOrbRef = useRef<SVGGElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stRef = useRef<ScrollTrigger | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);
  const paused = useUniverseMotionPaused();

  useEffect(() => {
    ensureGsapPlugins();
    const outer = outerSectionRef.current;
    const stage = pinStageRef.current;
    const track = trackRef.current;
    const wave = wavePathRef.current;
    const spark = sparkOrbRef.current;
    const mWave = mobileWavePathRef.current;
    const mSpark = mobileSparkOrbRef.current;
    if (!outer || !stage || !track) return;

    const cards = cardRefs.current.filter((c): c is HTMLDivElement => Boolean(c));

    if (paused) {
      gsap.set([track, ...cards], { clearProps: "all" });
      return;
    }

    let cancelled = false;
    let ctx: gsap.Context | null = null;

    const setup = () => {
      if (cancelled || !outerSectionRef.current) return;
      ensureGsapPlugins();

      ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const getMaxX = () => Math.max(0, track.scrollWidth - stage.clientWidth);

        // Aerodynamic scroll-velocity banking on enterprise deck cards
        gsap.set(cards, { transformPerspective: 1400 });

        if (wave) {
          gsap.set(wave, { drawSVG: "0%" });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.max(1900, getMaxX() * 1.1)}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            onUpdate: (self) => {
              stRef.current = self;
              setScrollPct(Math.round(self.progress * 100));
              const idx = Math.min(
                ENTERPRISE_DECK.length - 1,
                Math.max(0, Math.round(self.progress * (ENTERPRISE_DECK.length - 1)))
              );
              setActiveSlide(idx);

              // Subtle velocity-reactive banking (clamped cleanly to keep text razor-readable)
              const vel = gsap.utils.clamp(-3.2, 3.2, self.getVelocity() / -650);
              gsap.to(cards, {
                skewX: vel,
                rotateY: vel * 1.4,
                duration: 0.42,
                ease: "power3.out",
                overwrite: "auto",
              });
            },
            onScrubComplete: () => {
              gsap.to(cards, {
                skewX: 0,
                rotateY: 0,
                duration: 0.42,
                ease: "power3.out",
                overwrite: "auto",
              });
            },
          },
        });

        tl.to(
          track,
          {
            x: () => -getMaxX(),
            ease: "none",
            duration: 1,
          },
          0
        );

        if (wave) {
          tl.to(
            wave,
            {
              drawSVG: "100%",
              ease: "none",
              duration: 1,
            },
            0
          );

          if (spark) {
            tl.to(
              spark,
              {
                motionPath: {
                  path: wave,
                  align: wave,
                  alignOrigin: [0.5, 0.5],
                },
                ease: "none",
                duration: 1,
              },
              0
            );
          }
        }
      });

      // Mobile & tablet (< 1024px): 3D depth-scrubbed card deck + live DrawSVG wave ribbon!
      mm.add("(max-width: 1023px)", () => {
        gsap.set(cards, { transformPerspective: 1100 });

        cards.forEach((card, idx) => {
          gsap.fromTo(
            card,
            { y: 36, rotateX: 6, scale: 0.96 },
            {
              y: 0,
              rotateX: 0,
              scale: 1,
              ease: "power2.out",
              scrollTrigger: {
                trigger: card,
                start: "top 95%",
                end: "top 54%",
                scrub: 0.45,
                onEnter: () => setActiveSlide(idx),
                onEnterBack: () => setActiveSlide(idx),
              },
            }
          );
        });

        // Drive overall mobile section progress + DrawSVG wave + MotionPath spark orb
        if (mWave) {
          gsap.set(mWave, { drawSVG: "0%" });
          const mTl = gsap.timeline({
            scrollTrigger: {
              trigger: outer,
              start: "top 65%",
              end: "bottom 55%",
              scrub: 0.4,
              onUpdate: (self) => {
                setScrollPct(Math.round(self.progress * 100));
              },
            },
          });

          mTl.to(mWave, { drawSVG: "100%", ease: "none", duration: 1 }, 0);
          if (mSpark) {
            mTl.to(
              mSpark,
              {
                motionPath: {
                  path: mWave,
                  align: mWave,
                  alignOrigin: [0.5, 0.5],
                },
                ease: "none",
                duration: 1,
              },
              0
            );
          }
        }
      });
    }, outer);
    };

    const unsubscribe = onFirstScrollInteraction(setup);

    return () => {
      cancelled = true;
      unsubscribe();
      stRef.current = null;
      ctx?.revert();
    };
  }, [paused]);

  // Pulse the 4 runtime pipeline nodes in cascade when switching deck cards
  const prevSlideRef = useRef(0);
  useEffect(() => {
    if (prevSlideRef.current === activeSlide) return;
    prevSlideRef.current = activeSlide;
    const outer = outerSectionRef.current;
    if (!outer || paused) return;
    const item = ENTERPRISE_DECK[activeSlide];
    if (!item) return;

    ensureGsapPlugins();
    const nodes = outer.querySelectorAll<HTMLElement>(`[data-pipeline-node="${item.id}"]`);
    if (!nodes.length) return;

    const tween = gsap.fromTo(
      nodes,
      { y: 6 },
      {
        y: 0,
        duration: 0.42,
        stagger: 0.06,
        ease: "kineticSnap",
        clearProps: "y",
      }
    );

    return () => {
      tween.kill();
    };
  }, [activeSlide, paused]);

  const scrollToDeckIndex = (idx: number) => {
    const st = stRef.current;
    if (st) {
      const targetY =
        st.start + (idx / Math.max(1, ENTERPRISE_DECK.length - 1)) * (st.end - st.start);
      ensureGsapPlugins();
      gsap.to(window, {
        duration: 0.9,
        scrollTo: { y: targetY, autoKill: true },
        ease: "quantumOut",
      });
      return;
    }

    const card = cardRefs.current[idx];
    if (card) {
      setActiveSlide(idx);
      gsapScrollTo(card, { offsetY: 88, duration: 0.9, instant: paused });
    }
  };

  const jumpToArchitecture = (tab: ArchSystemId) => {
    window.dispatchEvent(new CustomEvent("select-architecture-tab", { detail: tab }));
    gsapScrollTo("#section-system-design", { offsetY: 64, duration: 1.05 });
  };

  return (
    <section
      ref={outerSectionRef}
      id="section-enterprise"
      aria-label="Enterprise Systems Shipped at Envint Services LLP"
      className="relative z-10 overflow-x-clip"
    >
      {/* Strict h-screen Flexbox Stage on Desktop -> ZERO bottom cutoff! */}
      <div
        ref={pinStageRef}
        className="w-full lg:h-screen flex flex-col justify-between pt-[76px] pb-4 overflow-hidden"
      >
        {/* 1. COMPACT SINGLE-ROW TOP HEADER (~60px tall) */}
        <div className="shrink-0 max-w-7xl w-full mx-auto px-6 md:px-12 pb-3 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
              <span className="text-cyan-600 dark:text-cyan-400 font-semibold">02</span>
              <span className="w-4 h-px bg-cyan-500/50" aria-hidden="true" />
              <span>Enterprise Production Systems · Envint Services LLP</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-zinc-950 dark:text-white mt-0.5 leading-tight">
              Multi-tenant SaaS, AI pipelines &amp; cloud security.
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ENTERPRISE_DECK.map((item, idx) => {
              const active = idx === activeSlide;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToDeckIndex(idx)}
                  className={`px-3 py-1 rounded-full font-mono text-[11px] border transition-all ${
                    active
                      ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-transparent font-semibold shadow-sm"
                      : "bg-black/[0.03] dark:bg-white/[0.05] border-black/10 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:border-cyan-500/50"
                  }`}
                >
                  {item.index} · {item.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Mobile/Tablet Live DrawSVG Trajectory Wave Progress Bar */}
        {!paused && (
          <div className="flex lg:hidden items-center gap-3 w-full mx-auto px-6 md:px-12 pb-4 font-mono text-[10px] text-zinc-500">
            <svg viewBox="0 0 400 20" className="flex-1 h-5 overflow-visible" fill="none" aria-hidden="true">
              <path
                d="M 0 10 Q 50 2, 100 10 T 200 10 T 300 10 T 400 10"
                stroke="currentColor"
                className="text-slate-400/30 dark:text-white/15"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />
              <path
                ref={mobileWavePathRef}
                d="M 0 10 Q 50 2, 100 10 T 200 10 T 300 10 T 400 10"
                stroke="url(#enterpriseWaveGradMobile)"
                strokeWidth="2.25"
                strokeLinecap="round"
              />
              <g ref={mobileSparkOrbRef}>
                <circle cx="0" cy="10" r="6" fill="rgba(34,211,238,0.28)" />
                <circle cx="0" cy="10" r="3" fill="#22d3ee" />
              </g>
              <defs>
                <linearGradient id="enterpriseWaveGradMobile" x1="0" y1="0" x2="400" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <span className="shrink-0 tabular-nums text-cyan-600 dark:text-cyan-400">
              0{activeSlide + 1} / 04 · {String(scrollPct).padStart(2, "0")}%
            </span>
          </div>
        )}

        {/* 2. HORIZONTAL GLIDING DECK (flex-1 min-h-0 guarantees every card fits cleanly inside 100vh!) */}
        <div className="flex-1 min-h-0 flex items-center">
          <div
            ref={trackRef}
            className={`px-6 md:px-12 flex gap-6 ${
              paused
                ? "flex-col w-full max-w-7xl mx-auto"
                : "flex-col lg:flex-row lg:flex-nowrap lg:w-max items-stretch"
            }`}
          >
            {ENTERPRISE_DECK.map((item, idx) => (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`w-full will-change-transform ${
                  paused ? "" : "lg:w-[min(84vw,990px)]"
                } shrink-0`}
              >
                <SpotlightCard
                  accent={item.accent}
                  as="article"
                  className={`relative w-full lg:min-h-[530px] xl:min-h-[565px] lg:max-h-[calc(100vh-160px)] p-6 sm:p-7 flex flex-col justify-between gap-5 overflow-y-auto transition-transform duration-300 ${
                    idx % 2 === 0 ? "lg:-rotate-[0.35deg]" : "lg:rotate-[0.35deg]"
                  } hover:rotate-0`}
                >
                  <BlueprintCrosshairs />

                  {/* Row 1: Title + 4 Compact KPI Tiles */}
                  <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 shrink-0">
                    <div className="min-w-0">
                      <span
                        className="inline-block px-3 py-0.5 rounded-full font-mono text-[10px] font-semibold uppercase tracking-wider border mb-2"
                        style={{
                          color: item.colorHex,
                          borderColor: `${item.colorHex}45`,
                          backgroundColor: `${item.colorHex}14`,
                        }}
                      >
                        {item.index} / 04 · {item.role}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
                        {item.title}
                      </h3>
                      <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 xl:w-[440px] shrink-0 gap-2.5">
                      {item.metrics.map((m) => (
                        <div
                          key={m.label}
                          className="px-3 py-2.5 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.08]"
                        >
                          <div className="font-display text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-white tabular-nums leading-tight">
                            {m.value}
                          </div>
                          <div className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 leading-tight truncate">
                            {m.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Row 2: Compact Precision Runtime Pipeline Schematic */}
                  <FuturisticPipelineSchematic item={item} />

                  {/* Row 3: Concise 2-Column Resume Accomplishments */}
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 text-xs sm:text-[13.5px] text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {item.bullets.map((b) => (
                      <li key={b} className="flex gap-2.5">
                        <span
                          className="font-mono select-none shrink-0 mt-0.5"
                          style={{ color: item.colorHex }}
                        >
                          ▹
                        </span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Row 4: Stack Pills + Action Bar (100% visible inside viewport!) */}
                  <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                    <div className="flex flex-wrap gap-1.5">
                      {item.stack.slice(0, 9).map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-black/[0.035] dark:bg-white/[0.045] border border-black/[0.06] dark:border-white/[0.07] text-zinc-600 dark:text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 shrink-0 font-mono text-xs">
                      {item.archTab && (
                        <button
                          type="button"
                          onClick={() => jumpToArchitecture(item.archTab!)}
                          className="px-3.5 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold hover:bg-cyan-600 dark:hover:bg-cyan-300 transition-colors"
                        >
                          Inspect 3D Topology ↓
                        </button>
                      )}
                      <a
                        href="/resume.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4"
                      >
                        Resume.pdf ↗
                      </a>
                    </div>
                  </div>
                </SpotlightCard>
              </div>
            ))}
          </div>
        </div>

        {/* 3. PROGRESSIVE SCROLL-DRAWN SVG WAVE RIBBON */}
        {!paused && (
          <div className="hidden lg:flex shrink-0 items-center gap-4 max-w-7xl w-full mx-auto px-12 pt-2 font-mono text-[10px] text-zinc-500">
            <svg viewBox="0 0 1000 26" className="flex-1 h-6 overflow-visible" fill="none" aria-hidden="true">
              <path
                d="M 0 13 Q 125 2, 250 13 T 500 13 T 750 13 T 1000 13"
                stroke="currentColor"
                className="text-slate-400/30 dark:text-white/15"
                strokeWidth="1.25"
                strokeDasharray="4 6"
              />
              <path
                ref={wavePathRef}
                d="M 0 13 Q 125 2, 250 13 T 500 13 T 750 13 T 1000 13"
                stroke="url(#enterpriseWaveGrad)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* GSAP MotionPathPlugin glowing telemetry spark riding the exact trajectory wave */}
              <g ref={sparkOrbRef}>
                <circle cx="0" cy="13" r="7" fill="rgba(34,211,238,0.28)" />
                <circle cx="0" cy="13" r="3.5" fill="#22d3ee" />
              </g>
              <defs>
                <linearGradient id="enterpriseWaveGrad" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#22d3ee" />
                  <stop offset="50%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </svg>
            <span className="shrink-0 tabular-nums text-cyan-600 dark:text-cyan-400">
              0{activeSlide + 1} / 04 · {String(scrollPct).padStart(2, "0")}%
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
