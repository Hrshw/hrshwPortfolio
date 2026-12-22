import React from "react";
import Link from "next/link";
import SystemDesignSection from "@/components/sections/SystemDesignSection";
import { constructMetadata, ogImageUrl, personSchemaRef, siteMetadata } from "@/lib/metadata";

export const metadata = constructMetadata({
  title: "Production Cloud & AI Blueprints: Nowverse, PulseGuard & FinOps | Rahul Shekhawat",
  description:
    "Production-grade cloud and AI system design comparisons covering Nowverse (Config-Driven AI Intelligence Engine), PulseGuard (ECS Fargate + BullMQ + TimescaleDB), Observyze (AI Observability), and SubTrackHub (Multi-Cloud FinOps).",
  path: "/system-design",
  image: ogImageUrl({ title: "Cloud architecture and system design", eyebrow: "Engineering" }),
});

const pageUrl = `${siteMetadata.siteUrl}/system-design`;

const ARCHITECTURE_COMPARISON = [
  {
    system: "Nowverse",
    workload: "Config-Driven Live Data & Validated AI Briefs",
    compute: "Next.js 15 App Router + Generic 8-Stage TS Engine",
    queue: "Multi-Provider AI Router + External Cron (/api/cron)",
    storage: "PostgreSQL (RLS) + NDJSON Audit Trail",
    scalingPattern: "2-file niche configs (Ajv schema), SSRF allowlists, deterministic TS metrics before LLM, 15 validation gates",
    outcome: "3 live niches · 98 offline hermetic tests · zero-edit core expansion proof",
    href: "/insights/nowverse-config-driven-ai-intelligence-engine",
  },
  {
    system: "PulseGuard",
    workload: "Global Uptime, DNS & TLS Auditing",
    compute: "AWS ECS Fargate (+ Spot Auto-Scale)",
    queue: "BullMQ on Redis",
    storage: "PostgreSQL + TimescaleDB (7d compression)",
    scalingPattern: "Async UDP dns.resolve4 eliminating libuv contention; queue-depth worker scaling",
    outcome: "500+ endpoints · 99.9% check success · up to 70% Spot savings",
    href: "/insights/pulseguard-realtime-monitoring-anomalies",
  },
  {
    system: "Observyze",
    workload: "AI Agent Tracing & Hallucination Safety",
    compute: "Native Auto-Instrument SDK + Node.js Ingest",
    queue: "Async Buffered Ingestion Queue",
    storage: "DynamoDB (sessions) + MongoDB (analytics)",
    scalingPattern: "Local in-memory redaction of configured PII fields with optional direct proxy bypass; deterministic + local NLI triage",
    outcome: "Early access · 2M+ traces/month reported · 70% faster debugging reported",
    href: "/insights/observyze-llm-pipeline-audit",
  },
  {
    system: "SubTrackHub",
    workload: "Multi-Cloud FinOps & Idle Spend Detection",
    compute: "Cron Workers + Gemini 2.5 Flash-Lite / Pro",
    queue: "BullMQ + ioredis rate-paced sweeps",
    storage: "MongoDB resource-state cache",
    scalingPattern: "14-day hourly metric compaction before LLM synthesis + API key rotation",
    outcome: "~35% staging pilot reduction with safe rollback guardrails",
    href: "/insights/subtrackhub-cloud-cost-optimization",
  },
  {
    system: "env-secret-lock",
    workload: "Local Developer Secret Vault CLI",
    compute: "Zero-overhead Node.js / TypeScript CLI",
    queue: "In-memory process environment injection",
    storage: "AES-256-GCM encrypted vault + PBKDF2 KDF",
    scalingPattern: "Git pre-commit hook blocking accidental plaintext credential leaks",
    outcome: "Active across 5+ engineering teams (published on npm)",
    href: "/insights/env-secret-lock-cryptography",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TechArticle",
      "@id": `${pageUrl}#article`,
      url: pageUrl,
      headline: "Cloud Architecture & Production System Design Blueprints",
      description:
        "Side-by-side technical specifications of production AWS architectures built by Rahul Singh Shekhawat across observability, monitoring, FinOps, and security tooling.",
      proficiencyLevel: "Expert",
      inLanguage: "en-US",
      isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
      author: personSchemaRef,
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", ".aeo-comparison-summary"],
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: siteMetadata.siteUrl },
        { "@type": "ListItem", position: 2, name: "System Design", item: pageUrl },
      ],
    },
  ],
};

export default function SystemDesignPage() {
  return (
    <main className="w-full bg-[var(--surface-canvas)] text-[var(--text-primary)] min-h-screen pt-28 pb-24 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-7xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-4 px-6 md:px-12">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
            <li>
              <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-zinc-800 dark:text-zinc-300">
              System Design
            </li>
          </ol>
        </nav>

        <SystemDesignSection headingLevel="h1" />

        {/* Server-rendered AEO/GEO Comparison Matrix — ensures ALL 4 architectures are indexable in raw SSR HTML */}
        <section aria-labelledby="arch-matrix-heading" className="mt-12 px-6 md:px-12">
          <div className="mb-6 max-w-3xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-400 mb-2">
              Reference Specification
            </p>
            <h2
              id="arch-matrix-heading"
              className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white"
            >
              Production architecture comparison matrix.
            </h2>
            <p className="aeo-comparison-summary mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every system shown above decouples ingestion from compute using managed queues, right-sizes storage by access pattern, and treats cloud spend and tail latency as first-class operational metrics.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-slate-900/10 dark:border-white/10 bg-white/95 dark:bg-[#0A0B10]/90 surface-specular">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-900/10 dark:border-white/10 font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                  <th className="py-4 px-5">System</th>
                  <th className="py-4 px-5">Compute Tier</th>
                  <th className="py-4 px-5">Queue / Isolation</th>
                  <th className="py-4 px-5">Storage</th>
                  <th className="py-4 px-5">Key Scaling Decision</th>
                  <th className="py-4 px-5">Measured Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/[0.06] dark:divide-white/[0.06]">
                {ARCHITECTURE_COMPARISON.map((row) => (
                  <tr key={row.system} className="hover:bg-cyan-500/[0.03] transition-colors">
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <Link
                        href={row.href}
                        className="font-display font-semibold text-zinc-950 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                      >
                        {row.system} →
                      </Link>
                      <div className="text-[11px] text-zinc-500 mt-0.5">{row.workload}</div>
                    </td>
                    <td className="py-4 px-5 align-top text-zinc-700 dark:text-zinc-300">{row.compute}</td>
                    <td className="py-4 px-5 align-top text-zinc-700 dark:text-zinc-300">{row.queue}</td>
                    <td className="py-4 px-5 align-top text-zinc-700 dark:text-zinc-300">{row.storage}</td>
                    <td className="py-4 px-5 align-top text-zinc-600 dark:text-zinc-400 max-w-xs leading-relaxed">
                      {row.scalingPattern}
                    </td>
                    <td className="py-4 px-5 align-top font-mono text-xs text-cyan-700 dark:text-cyan-300">
                      {row.outcome}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="mt-10 px-6 md:px-12 text-zinc-600 dark:text-zinc-400 max-w-3xl text-sm leading-relaxed">
          The long-form reasoning behind these designs is covered in{" "}
          <Link
            href="/insights/aws-serverless-lambda-best-practices"
            className="text-cyan-700 dark:text-cyan-400 underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            the serverless best-practices write-up
          </Link>
          , and the ingestion pipeline itself is detailed in{" "}
          <Link
            href="/insights/building-observyze-ai-observability-platform"
            className="text-cyan-700 dark:text-cyan-400 underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            the Observyze build notes
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
