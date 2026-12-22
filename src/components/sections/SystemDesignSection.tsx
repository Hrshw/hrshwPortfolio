"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import SpotlightCard from "@/components/ui/SpotlightCard";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import ViewportLazyMount from "@/components/ui/ViewportLazyMount";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { detectWebGLQuality, useUniverseMotionPaused } from "@/lib/universe-motion";
import {
  ARCH_TOPOLOGIES,
  type ArchNodeMeta,
  type ArchSpecCategory,
  type ArchSystemId,
} from "@/components/3d/architecture-data";

const ArchitectureScene3D = dynamic(
  () => import("@/components/3d/ArchitectureScene3D"),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] sm:h-[520px] flex flex-col items-center justify-center gap-3 font-mono text-xs text-zinc-500">
        <div className="w-10 h-10 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
        <span>Initializing 3D Holographic Topology...</span>
      </div>
    ),
  }
);

interface ArchitectureSpec {
  id: ArchSystemId;
  title: string;
  subtitle: string;
  insightHref: string;
  spikeSummary: string;
  scaling: string[];
  costOpt: string[];
  monitoring: string[];
  cicd: string[];
}

const ARCH_SPECS: ArchitectureSpec[] = [
  {
    id: "capitalens",
    title: "CapitaLens",
    subtitle: "Multi-Tenant Enterprise ESG, Gemini AI & AWS KMS Platform",
    insightHref: "/resume.pdf",
    spikeSummary:
      "Tenant-aware Redis stampede locks absorb 10× ESG report burst · Prefix/context cache caps Gemini tokens · AWS KMS isolation locked.",
    scaling: [
      "Architected 48+ Mongoose models and 75+ domain services supporting Investor–Fund–Portfolio–LP hierarchies and GHG Scope 1–3 rollups.",
      "Engineered tenant-aware Redis cache-aside with distributed stampede locking and Pub/Sub cross-instance invalidation.",
      "Delivered Socket.IO real-time collaboration and a thrice-daily scheduled KPI digest dispatcher with atomic batch claiming.",
    ],
    costOpt: [
      "Built SmartCapture AI (PDF/DOCX/Excel batch KPI extraction) on Google Gemini with model tiering, prefix/context caching, and batch embeddings.",
      "Added structured JSON repair and persistent Redis AI caching paired with MongoDB Atlas Vector Search RAG.",
    ],
    monitoring: [
      "Implemented per-tenant AWS KMS AES-256-GCM field-level envelope encryption, RSA/AES payload transit encryption, TOTP 2FA/MFA, and SAML 2.0 / OIDC SSO with RBAC.",
      "Led a 4-phase full-stack OWASP security audit remediating 37/37 findings (10/10 Critical, 15/15 High) with 0 high/critical FE CVEs and 151/151 Jest security tests passing.",
    ],
    cicd: [
      "Automated AWS CodePipeline, CodeBuild, CodeDeploy, and PM2 deployment pipelines cutting release cycles by 30%.",
      "Replaced legacy SheetJS with hardened private S3 magic-byte uploads, pre-signed URLs, and Excel formula injection defenses.",
    ],
  },
  {
    id: "add-esdd",
    title: "ADD AI Pipeline",
    subtitle: "Polyglot Qwen 2.5 7B Multilingual ESDD Extraction Engine",
    insightHref: "/resume.pdf",
    spikeSummary:
      "Redis semaphores pace concurrent 10× multi-user extraction · RunPod serverless GPU workers scale cleanly · $0 English fast-path avoids translate spend.",
    scaling: [
      "Combined Node.js/Express API, Python FastAPI AI service, and containerized Qwen 2.5 7B inference on RunPod Serverless GPU & Ollama on GCP Cloud Run.",
      "Scaled concurrent multi-user document reviews using Redis semaphores, Socket.IO Redis adapter live progress streaming, and cooperative pause/stop controls.",
    ],
    costOpt: [
      "Benchmarked 100 documents end-to-end (upload/OCR/mapping ~61s, deep extraction ~73s) for $0.064 total GPU cost (~$0.0006/doc).",
      "Engineered SHA-256 L1/L2 Redis translation caching + a $0 English fast-path across English, Hindi, Marathi, and Kannada pipelines.",
    ],
    monitoring: [
      "Integrated batched GCP Cloud Vision OCR, Google Cloud Translation v3, AI4Bharat IndicXlit transliteration, and cross-facility bleed/conflict guards (CTO vs. CTE).",
      "Implemented IP-stripped exports and exact per-job compute cost tracking for auditable due diligence reporting.",
    ],
    cicd: [
      "Containerized Python AI inference and Node services with Docker on GCP Cloud Run and RunPod Serverless.",
      "Automated React 19 PWA delivery via GitHub Actions to Firebase Hosting with Google Drive & AWS S3/SES connectors.",
    ],
  },
  {
    id: "pulseguard",
    title: "PulseGuard",
    subtitle: "Event-Driven Global Uptime & SSL Monitoring Engine",
    insightHref: "/insights/pulseguard-realtime-monitoring-anomalies",
    spikeSummary:
      "BullMQ buffers 10× check burst · 2 extra Fargate Spot blades spin up automatically · 0 dropped checks.",
    scaling: [
      "Eliminated libuv thread-pool lock contention on concurrent checks by overriding DNS resolution with async UDP dns.resolve4.",
      "Auto-scaled ECS Fargate polling workers dynamically from BullMQ Redis queue-depth signals.",
      "Engineered non-blocking raw TLS socket audits for SNI certificate expiry checks with minimal memory footprint.",
    ],
    costOpt: [
      "Adopted Fargate Spot capacity for non-critical worker tiers, cutting active compute spend by up to 70%.",
      "Added localized DNS and connection metadata caching to avoid redundant external lookups.",
      "Configured automated TimescaleDB compression policies on telemetry chunks older than 7 days.",
    ],
    monitoring: [
      "Continuously tracks endpoint uptime, DNS integrity, TLS handshake latency, and SSL expiry thresholds.",
      "Applies a moving Z-score latency baseline to filter transient network jitter and eliminate false alerts.",
      "Dispatches fan-out notifications across Email, SMS, Slack, and Discord webhooks on confirmed incidents.",
    ],
    cicd: [
      "GitHub Actions builds multi-platform Docker images and pushes immutable tags to AWS ECR.",
      "Triggers zero-downtime rolling ECS service deployments via versioned task definition updates.",
    ],
  },
  {
    id: "nowverse",
    title: "Nowverse",
    subtitle: "Config-Driven Multi-Source Intelligence Engine & 15-Gate AI Pipeline",
    insightHref: "/insights/nowverse-config-driven-ai-intelligence-engine",
    spikeSummary:
      "Circuit breakers fail over across Gemini 1–3 → OpenRouter 1–3 → xKiro → mock · Failed validation gates withhold publish while last accepted snapshot stays live.",
    scaling: [
      "Decoupled generic 8-stage engine (config, prompt, sources, analysis, ai, validation, output, audit) from domain definitions — adding a niche requires only configs/<niche>.yaml and prompts/<niche>.md.",
      "Isolated connector failures per source (rest-api, rss-atom, file) with allowedHosts SSRF checks via ipaddr.js and bundled fixture degradation.",
      "Separated public read models (/api/nowverse/*) backed by PostgreSQL + RLS from admin run/config APIs gated by verified Google account IDs.",
    ],
    costOpt: [
      "Computes all numeric metrics (deduplicate, rank, Z-score, moving-average, threshold, aggregate) deterministically in TypeScript before LLM synthesis — zero tokens spent on arithmetic.",
      "Routes across free-tier OpenAI-compatible pools (Gemini 2.5 Flash-Lite keys 1–3, OpenRouter nvidia/nemotron-3.5-lightning:free keys 1–3, xKiro, NVIDIA NIM) with per-provider circuit breakers and deterministic mock terminal fallback.",
      "Supports external cron scheduling (/api/cron?task=feeds and ?task=monitors) with Bearer CRON_SECRET for serverless hosting without idle timers.",
    ],
    monitoring: [
      "Enforces 15 validation gates including output-schema (Ajv), source-backed-claims, citation-coverage, numeric-range, freshness, and evidence-grounding.",
      "Wraps retrieved external text in <<<UNTRUSTED_EVIDENCE_START>>> fences so source headlines cannot hijack prompt instructions.",
      "Appends immutable audit.ndjson trails and exposes GET /api/health returning HTTP 503 when any niche exceeds its freshness budget.",
    ],
    cicd: [
      "Hermetic offline Vitest suite (98 tests across 10 files) verifies every niche, all 15 gates, SSRF refusals, and provider circuit breaking with zero network credentials.",
      "tests/expansion.test.ts provisions a new city-weather niche at test time and hashes src/engine/core/ before and after to prove zero engine bytes changed.",
    ],
  },
  {
    id: "observyze",
    title: "Observyze",
    subtitle: "Zero-Trust AI Observability & Agent Safety Platform",
    insightHref: "/insights/observyze-llm-pipeline-audit",
    spikeSummary:
      "Async buffer absorbs 10× trace surge · Local in-memory redaction of configured PII fields & NLI filters protect provider calls & API budget.",
    scaling: [
      "Compiled the hot-path SDK instrumentation core for sub-millisecond overhead per LLM span.",
      "Decoupled ingestion from database persistence using an async message buffer to absorb traffic spikes cleanly.",
      "Batched hierarchical trace writes to protect DynamoDB and MongoDB connection pools at 2M+ traces/month.",
    ],
    costOpt: [
      "Deterministic checks (schema/syntax validation) catch common failures at zero LLM token cost.",
      "Local NLI grounding evaluators resolve ~85% of checks without calling frontier models.",
      "Cold-storage archival keeps hot analytical collections fast while preserving reproducible audit trails.",
    ],
    monitoring: [
      "Renders parent-child trace trees mapping prompts, vector retrieval chunks, tool calls, latency, and token cost.",
      "Scores hallucinations with a 3-class verdict system (entailed / neutral / contradicted) and circuit breakers.",
      "Executes local in-memory redaction of configured pattern fields (emails, API keys, SSNs, Luhn-checked cards) before telemetry export, with optional direct proxy bypass.",
    ],
    cicd: [
      "Monorepo workspace pipelines selectively build, lint, and test affected SDK & ingest packages on every PR.",
      "Automated TypeScript compilation and containerized staging verification before production rollout.",
    ],
  },
  {
    id: "subtrackhub",
    title: "SubTrackHub",
    subtitle: "Multi-Cloud Billing Aggregator & Gemini FinOps Optimizer",
    insightHref: "/insights/subtrackhub-cloud-cost-optimization",
    spikeSummary:
      "BullMQ paces multi-cloud Cost Explorer queries · Gemini API key rotator sustains throughput with zero duplicate AWS API fees.",
    scaling: [
      "Distributed cron sweeps via BullMQ + ioredis pace concurrent AWS Cost Explorer, Azure ARM, and GCP queries.",
      "Compacts raw 14-day hourly billing streams into structured daily utilization vectors before LLM synthesis.",
    ],
    costOpt: [
      "Pairs Gemini Flash-Lite and Pro tiers with multi-key rotation and MongoDB state caching to eliminate duplicate Cost Explorer fees.",
      "Produces rollback-ready cleanup proposals yielding an average 35% AWS infrastructure spend reduction.",
    ],
    monitoring: [
      "Generates efficiency health scores per idle EC2, unattached EBS volume, and oversized RDS instance.",
      "Turns raw FinOps spreadsheets into developer-friendly cost diagnostics and actionable markdown remediation roadmaps.",
    ],
    cicd: [
      "Version-controlled AWS CDK infrastructure definitions validated through automated GitHub Actions integration checks.",
      "Containerized microservice deployments with explicit schema checks before release.",
    ],
  },
];

// Clean Animated 2D Blueprint Topology (both selectable mode & accessible fallback)
function Blueprint2DTopology({
  systemId,
  selectedNodeId,
  spikeMode,
  onSelectNode,
}: {
  systemId: ArchSystemId;
  selectedNodeId: string | null;
  spikeMode: boolean;
  onSelectNode: (node: ArchNodeMeta) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const paused = useUniverseMotionPaused();
  const topology = ARCH_TOPOLOGIES[systemId];
  const visibleNodes = topology.nodes.filter((n) => !n.spikeOnly || spikeMode);

  // GSAP DrawSVGPlugin conduit draw-in + staggered node pop when switching systems
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || paused) return;

    ensureGsapPlugins();
    const ctx = gsap.context(() => {
      const paths = svg.querySelectorAll("[data-arch-conduit]");
      const nodes = svg.querySelectorAll("[data-arch-node]");
      gsap.fromTo(
        paths,
        { drawSVG: "0%" },
        { drawSVG: "100%", duration: 0.72, stagger: 0.05, ease: "quantumOut" }
      );
      gsap.fromTo(
        nodes,
        { opacity: 0, scale: 0.88 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.045,
          ease: "kineticSnap",
          transformOrigin: "50% 50%",
        }
      );
    }, svg);

    return () => ctx.revert();
  }, [systemId, spikeMode, paused]);

  // Map 3D x/y coords cleanly into 2D SVG coordinates (viewBox 0 0 420 420)
  const mapX = (x: number) => 210 + x * 62;
  const mapY = (y: number) => 210 - y * 74;

  return (
    <div className="w-full h-[460px] sm:h-[520px] p-4 flex items-center justify-center relative bg-blueprint-dots">
      <svg
        ref={svgRef}
        viewBox="0 0 420 420"
        className="w-full h-full max-w-[440px]"
        role="img"
        aria-label={`${systemId} interactive architecture blueprint`}
      >
        {/* Flowing Bézier data conduits */}
        {topology.edges
          .filter((e) => !e.spikeOnly || spikeMode)
          .map((edge, idx) => {
            const x1 = mapX(edge.from[0]);
            const y1 = mapY(edge.from[1]);
            const x2 = mapX(edge.to[0]);
            const y2 = mapY(edge.to[1]);
            const midY = (y1 + y2) / 2;
            const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
            return (
              <g key={idx}>
                <path data-arch-conduit="" d={d} fill="none" stroke={edge.color} strokeOpacity="0.24" strokeWidth="2" />
                <path
                  d={d}
                  fill="none"
                  stroke={edge.color}
                  strokeWidth="2.2"
                  strokeDasharray="6 18"
                  className={spikeMode ? "animate-beam-flow-fast" : "animate-beam-flow"}
                />
              </g>
            );
          })}

        {/* Interactive nodes */}
        {visibleNodes.map((node) => {
          const cx = mapX(node.position[0]);
          const cy = mapY(node.position[1]);
          const active = selectedNodeId === node.id;
          const w = node.spikeOnly ? 124 : 148;
          const h = 44;

          return (
            <g
              key={node.id}
              data-arch-node=""
              transform={`translate(${cx - w / 2}, ${cy - h / 2})`}
              onClick={() => onSelectNode(node)}
              className="cursor-pointer"
            >
              <rect
                width={w}
                height={h}
                rx="10"
                className={
                  active
                    ? "fill-zinc-900 dark:fill-zinc-950 stroke-cyan-400"
                    : "fill-white/95 dark:fill-[#0E1018]/95 stroke-zinc-300 dark:stroke-white/15"
                }
                strokeWidth={active ? 1.8 : 1}
              />
              <circle cx="12" cy={h / 2} r="3.5" fill={node.color} />
              <text
                x="22"
                y="19"
                className={`font-mono text-[10px] font-semibold ${active ? "fill-white" : "fill-zinc-900 dark:fill-zinc-100"
                  }`}
              >
                {node.label}
              </text>
              <text
                x="22"
                y="33"
                className="font-mono text-[8px] fill-zinc-500 dark:fill-zinc-400"
              >
                {node.sublabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface SystemDesignSectionProps {
  headingLevel?: "h1" | "h2";
}

export default function SystemDesignSection({
  headingLevel = "h2",
}: SystemDesignSectionProps) {
  const [activeTab, setActiveTab] = useState<ArchSystemId>("capitalens");
  const [viewMode, setViewMode] = useState<"3d" | "2d">("2d");
  const [spikeMode, setSpikeMode] = useState(false);
  const [selectedNode, setSelectedNode] = useState<ArchNodeMeta>(
    ARCH_TOPOLOGIES.capitalens.nodes[2]
  );
  const telemetryRef = useRef<HTMLDivElement>(null);
  const paused = useUniverseMotionPaused();

  // Promote desktop hardware GPUs to 3D Stage automatically while keeping mobile crisp on 2D Spec
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    if (desktop && fine && detectWebGLQuality() !== "fallback") {
      const id = window.setTimeout(() => setViewMode("3d"), 0);
      return () => window.clearTimeout(id);
    }
  }, []);

  const selectTab = (tabId: ArchSystemId) => {
    setActiveTab(tabId);
    setSelectedNode(ARCH_TOPOLOGIES[tabId].nodes[1] ?? ARCH_TOPOLOGIES[tabId].nodes[0]);
  };

  // GSAP ScrambleText telemetry readout whenever node or spike mode changes
  useEffect(() => {
    const el = telemetryRef.current;
    if (!el) return;
    const text = spikeMode ? selectedNode.telemetrySpike : selectedNode.telemetryNormal;
    if (paused) {
      el.textContent = text;
      return;
    }

    ensureGsapPlugins();
    const tween = gsap.to(el, {
      duration: 0.58,
      scrambleText: {
        text,
        chars: "0123456789ms·/%x",
        speed: 0.72,
      },
      ease: "none",
    });

    return () => {
      tween.kill();
    };
  }, [selectedNode, spikeMode, paused]);

  // Listen for cross-section jumps from ProjectsSection
  useEffect(() => {
    const onJump = (e: Event) => {
      const detail = (e as CustomEvent<ArchSystemId>).detail;
      if (detail && ARCH_TOPOLOGIES[detail]) {
        selectTab(detail);
      }
    };
    window.addEventListener("select-architecture-tab", onJump);
    return () => window.removeEventListener("select-architecture-tab", onJump);
  }, []);

  const currentSpec = ARCH_SPECS.find((s) => s.id === activeTab) ?? ARCH_SPECS[0];
  const activeCategory: ArchSpecCategory = selectedNode.category;

  const specGroups: {
    key: ArchSpecCategory;
    title: string;
    dot: string;
    items: string[];
  }[] = [
      { key: "scaling", title: "Scaling & Throughput", dot: "bg-cyan-400", items: currentSpec.scaling },
      { key: "costOpt", title: "FinOps & Cost Boundaries", dot: "bg-amber-400", items: currentSpec.costOpt },
      { key: "monitoring", title: "Observability & Safety", dot: "bg-violet-400", items: currentSpec.monitoring },
      { key: "cicd", title: "Deployment & CI/CD", dot: "bg-emerald-400", items: currentSpec.cicd },
    ];

  return (
    <section
      id="section-system-design"
      className="py-24 md:py-32 px-6 md:px-12 relative z-10"
    >
      <div>
        <SectionHeader
          index="04"
          eyebrow="System Design Studio"
          title="Interactive cloud topologies."
          description="Explore real production architectures in 3D or 2D. Click any compute layer to inspect its trade-offs, or simulate a 10× traffic spike to watch back-pressure and auto-scaling engage."
          headingLevel={headingLevel}
          action={
            currentSpec.insightHref.endsWith(".pdf") ? (
              <a
                href={currentSpec.insightHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                <span>Inspect {currentSpec.title} on Resume</span>
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link
                href={currentSpec.insightHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                <span>Read {currentSpec.title} Deep Dive</span>
                <span aria-hidden="true">→</span>
              </Link>
            )
          }
        />

        {/* Controls Bar: System Tabs + 3D/2D Switch + 10x Spike Simulator */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap gap-2">
            {ARCH_SPECS.map((tab) => {
              const active = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => selectTab(tab.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium tracking-tight transition-all ${active
                    ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 shadow-md"
                    : "bg-black/[0.04] dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-black/[0.06] dark:border-white/[0.07]"
                    }`}
                >
                  {tab.title}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Simulate 10x Traffic Spike Toggle */}
            <button
              type="button"
              onClick={() => setSpikeMode((v) => !v)}
              aria-pressed={spikeMode}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono font-medium border transition-all ${spikeMode
                ? "bg-amber-500/15 border-amber-500/50 text-amber-700 dark:text-amber-300 shadow-lg shadow-amber-500/10"
                : "bg-white/70 dark:bg-white/[0.04] border-black/10 dark:border-white/15 text-zinc-700 dark:text-zinc-300 hover:border-amber-500/40"
                }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${spikeMode ? "bg-amber-400 animate-ping" : "bg-emerald-400"
                  }`}
              />
              <span>{spikeMode ? "10× Spike Active (Reset)" : "Simulate 10× Traffic Spike"}</span>
            </button>

            {/* 3D / 2D Mode Toggle */}
            <div className="inline-flex rounded-full p-0.5 border border-black/10 dark:border-white/10 bg-black/[0.04] dark:bg-white/[0.04] font-mono text-[11px]">
              <button
                type="button"
                onClick={() => setViewMode("3d")}
                className={`px-3 py-1.5 rounded-full transition-colors ${viewMode === "3d"
                  ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                  }`}
              >
                3D Stage
              </button>
              <button
                type="button"
                onClick={() => setViewMode("2d")}
                className={`px-3 py-1.5 rounded-full transition-colors ${viewMode === "2d"
                  ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 font-semibold"
                  : "text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white"
                  }`}
              >
                2D Spec
              </button>
            </div>
          </div>
        </div>

        {/* Main 12-Col Studio Split with Scroll-Scrubbed Convergence */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* LEFT (6 cols): Interactive 3D / 2D Canvas + Node Telemetry Bar */}
          <ScrollReveal3D variant="split-left" className="lg:col-span-6">
          <div className="h-full relative rounded-3xl border border-slate-900/10 dark:border-white/10 bg-white/95 dark:bg-[#08090E]/90 backdrop-blur-xl surface-specular overflow-hidden flex flex-col">
            <BlueprintCrosshairs />

            {/* Top bar */}
            <div className="px-5 py-3.5 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between gap-2 bg-black/[0.015] dark:bg-white/[0.015]">
              <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400 truncate">
                {currentSpec.subtitle}
              </div>
            </div>

            {/* Spike status banner */}
            <AnimatePresence>
              {spikeMode && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden border-b border-amber-500/25 bg-amber-500/10"
                >
                  <div className="px-5 py-2.5 font-mono text-[11px] text-amber-700 dark:text-amber-300 flex items-center gap-2">
                    <span>⚡</span>
                    <span>{currentSpec.spikeSummary}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Stage */}
            <div className="flex-1 relative bg-[radial-gradient(ellipse_at_center,#edf2f8_0%,#f5f8fc_100%)] dark:bg-[radial-gradient(ellipse_at_center,#0b1120_0%,#06080f_72%,#040509_100%)]">
              {viewMode === "3d" ? (
                <ViewportLazyMount
                  fallback={
                    <Blueprint2DTopology
                      systemId={activeTab}
                      selectedNodeId={selectedNode.id}
                      spikeMode={spikeMode}
                      onSelectNode={setSelectedNode}
                    />
                  }
                >
                  <ArchitectureScene3D
                    systemId={activeTab}
                    selectedNodeId={selectedNode.id}
                    spikeMode={spikeMode}
                    onSelectNode={setSelectedNode}
                    fallback={
                      <Blueprint2DTopology
                        systemId={activeTab}
                        selectedNodeId={selectedNode.id}
                        spikeMode={spikeMode}
                        onSelectNode={setSelectedNode}
                      />
                    }
                  />
                </ViewportLazyMount>
              ) : (
                <Blueprint2DTopology
                  systemId={activeTab}
                  selectedNodeId={selectedNode.id}
                  spikeMode={spikeMode}
                  onSelectNode={setSelectedNode}
                />
              )}
            </div>

            {/* Bottom Selected Node Telemetry Inspector */}
            <div className="px-5 py-4 border-t border-black/[0.07] dark:border-white/[0.08] bg-white/80 dark:bg-[#0B0C12]/90 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: selectedNode.color }}
                />
                <div>
                  <div className="font-mono text-xs font-semibold text-zinc-950 dark:text-white">
                    {selectedNode.label}{" "}
                    <span className="font-normal text-zinc-600 dark:text-zinc-400">· {selectedNode.sublabel}</span>
                  </div>
                </div>
              </div>
              <div
                ref={telemetryRef}
                className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400"
              >
                {spikeMode ? selectedNode.telemetrySpike : selectedNode.telemetryNormal}
              </div>
            </div>
          </div>
          </ScrollReveal3D>

          {/* RIGHT (6 cols): Interactive Synced Technical Spec Panel */}
          <ScrollReveal3D variant="split-right" className="lg:col-span-6">
          <SpotlightCard accent="cyan" className="h-full p-6 sm:p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5 h-full flex flex-col justify-between"
              >
                <div className="space-y-5">
                  {specGroups.map((group) => {
                    const highlighted = activeCategory === group.key;
                    return (
                      <div
                        key={group.key}
                        className={`rounded-2xl p-4 border transition-all duration-300 ${highlighted
                          ? "border-cyan-500/40 bg-cyan-500/[0.06] dark:bg-cyan-400/[0.06]"
                          : "border-black/[0.05] dark:border-white/[0.06] bg-black/[0.015] dark:bg-white/[0.015]"
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-zinc-900 dark:text-white flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${group.dot}`} />
                            {group.title}
                          </h3>
                          {highlighted && (
                            <span className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400">
                              Linked to {selectedNode.label}
                            </span>
                          )}
                        </div>
                        <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                          {group.items.map((item, idx) => (
                            <li key={idx} className="flex gap-2.5">
                              <span className="text-zinc-400 dark:text-zinc-600 select-none">—</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>
          </SpotlightCard>
          </ScrollReveal3D>
        </div>
      </div>
    </section>
  );
}
