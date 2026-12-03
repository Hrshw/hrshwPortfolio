import React from "react";
import Link from "next/link";
import CalBookingTrigger from "@/components/CalBookingTrigger";
import { type EngagementIntent } from "@/lib/booking";

type Variant = "aws" | "ai" | "general";

interface VariantConfig {
  intent: EngagementIntent;
  eyebrow: string;
  heading: string;
  body: string;
  primaryLabel: string;
  secondaryLabel: string;
  secondaryHref: string;
  secondaryExternal?: boolean;
}

const VARIANTS: Record<Variant, VariantConfig> = {
  aws: {
    intent: "aws-audit",
    eyebrow: "Fixed-Scope FinOps & Infra Review",
    heading: "AWS bill growing faster than traffic?",
    body: "I run fixed-scope 5-day AWS FinOps & architecture audits (read-only billing/infra review + rollback-safe cleanup plan). Target: cut 20–35% idle cloud spend.",
    primaryLabel: "Book a 15-Min Scope Call",
    secondaryLabel: "View System Blueprints →",
    secondaryHref: "/system-design",
  },
  ai: {
    intent: "ai-audit",
    eyebrow: "Production AI & RAG Hardening",
    heading: "Shipping LLMs to production without blind spots?",
    body: "I run fixed-scope AI & RAG pipeline reliability audits—in-memory PII redaction, trace observability, and token-cost control.",
    primaryLabel: "Book a 15-Min Scope Call",
    secondaryLabel: "Try Observyze →",
    secondaryHref: "https://observyze.com",
    secondaryExternal: true,
  },
  general: {
    intent: "architecture-sprint",
    eyebrow: "Fixed-Scope Architecture & Execution",
    heading: "Need senior AWS, Node.js, or AI execution?",
    body: "Available for fixed-scope AWS cost audits, AI pipeline hardening, and backend architecture sprints.",
    primaryLabel: "Book a 15-Min Call",
    secondaryLabel: "View System Blueprints →",
    secondaryHref: "/system-design",
  },
};

function resolveVariant(slug: string, tags: string[]): Variant {
  const lowerSlug = slug.toLowerCase();
  const lowerTags = tags.map((t) => t.toLowerCase());
  const hasTag = (candidates: string[]) => lowerTags.some((t) => candidates.includes(t));

  // 1. Explicit AWS / Cloud / FinOps / Serverless / Infra monitoring posts
  if (
    hasTag([
      "finops",
      "cloud costs",
      "cloud migration",
      "serverless",
      "lambda",
      "infrastructure",
      "monitoring",
    ]) ||
    /(?:^|-)(?:aws|cloud|serverless|subtrackhub|pulseguard)(?:-|$)/.test(lowerSlug)
  ) {
    return "aws";
  }

  // 2. AI / LLM / RAG / Observability posts
  if (
    hasTag([
      "ai observability",
      "ai engineering",
      "rag",
      "llm",
      "llms",
      "observability",
      "ai",
    ]) ||
    /(?:observyze|llm|rag)/.test(lowerSlug)
  ) {
    return "ai";
  }

  // 3. Fallback if tagged AWS
  if (hasTag(["aws"])) return "aws";

  // 4. All other engineering / SaaS / security / MVP articles
  return "general";
}

export default function AuditCtaCard({
  slug,
  tags,
}: {
  slug: string;
  tags: string[];
}) {
  const variant = resolveVariant(slug, tags);
  const config = VARIANTS[variant];

  const primaryClass =
    "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs sm:text-sm font-semibold tracking-tight hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors";

  const secondaryClass =
    "inline-flex items-center gap-1.5 text-xs font-mono text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4 transition-colors";

  return (
    <aside
      aria-label={config.eyebrow}
      className="rounded-2xl border border-black/[0.08] dark:border-white/[0.09] bg-white/80 dark:bg-[#0B0C12]/85 p-6 sm:p-7 surface-specular"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-400 mb-2">
        {config.eyebrow}
      </p>
      <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2.5">
        {config.heading}
      </h2>
      <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5 max-w-2xl">
        {config.body}
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <CalBookingTrigger
          label={config.primaryLabel}
          intent={config.intent}
          className={primaryClass}
        />

        {config.secondaryExternal ? (
          <a
            href={config.secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className={secondaryClass}
          >
            {config.secondaryLabel}
          </a>
        ) : (
          <Link href={config.secondaryHref} className={secondaryClass}>
            {config.secondaryLabel}
          </Link>
        )}
      </div>
    </aside>
  );
}
