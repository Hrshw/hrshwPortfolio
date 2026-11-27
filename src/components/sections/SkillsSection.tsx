"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { capabilities } from "@/lib/capabilities";
import SpotlightCard from "@/components/ui/SpotlightCard";
import SectionHeader from "@/components/ui/SectionHeader";

const CORE_STACK = [
  "AWS CDK",
  "Lambda",
  "ECS / Fargate",
  "API Gateway",
  "SQS",
  "DynamoDB",
  "RDS PostgreSQL",
  "S3",
  "CloudFront",
  "Node.js",
  "Fastify",
  "Express",
  "TypeScript",
  "Python",
  "React",
  "Next.js",
  "Tailwind CSS",
  "BullMQ",
  "Redis",
  "MongoDB Atlas Vector Search",
  "RAG pipelines",
  "LLM APIs",
  "AES-256-GCM",
  "GitHub Actions",
];

export default function SkillsSection() {
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const highlightedStack = useMemo(() => {
    if (!hoveredSlug) return null;
    const cap = capabilities.find((c) => c.slug === hoveredSlug);
    if (!cap) return null;
    return new Set(cap.stack.map((s) => s.toLowerCase()));
  }, [hoveredSlug]);

  return (
    <section id="section-skills" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeader
          index="05"
          eyebrow="Technical Focus & Stack"
          title="Architecture capabilities matrix."
          description="Hover any focus area to highlight its production stack below, or open its dedicated technical guide to explore patterns, trade-offs, and benchmarks."
          action={
            <Link
              href="/specialization"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              <span>All Focus Areas</span>
              <span aria-hidden="true">→</span>
            </Link>
          }
        />

        {/* 6 Focus Area Cards synced with capabilities.ts */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {capabilities.map((cap, idx) => {
            const leadMetric = cap.metrics[0];
            return (
              <motion.div
                key={cap.slug}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                onMouseEnter={() => setHoveredSlug(cap.slug)}
                onMouseLeave={() => setHoveredSlug(null)}
              >
                <SpotlightCard
                  accent={idx % 3 === 0 ? "cyan" : idx % 3 === 1 ? "emerald" : "violet"}
                  className="h-full p-6"
                >
                  <Link
                    href={`/specialization/${cap.slug}`}
                    className="group h-full flex flex-col justify-between gap-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                          0{idx + 1} · Domain
                        </span>
                        {leadMetric && (
                          <span className="font-mono text-[11px] font-semibold text-cyan-600 dark:text-cyan-400 tabular-nums">
                            {leadMetric.value}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-xl font-semibold tracking-tight text-zinc-950 dark:text-white group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                        {cap.name}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {cap.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-xs font-mono text-zinc-500">
                      <span className="truncate pr-2">{leadMetric?.label}</span>
                      <span className="shrink-0 group-hover:text-cyan-500 transition-colors">
                        Guide →
                      </span>
                    </div>
                  </Link>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>

        {/* Interactive Production Stack Highlight Bar */}
        <div className="mt-8 rounded-3xl border border-black/[0.08] dark:border-white/[0.08] bg-white/70 dark:bg-[#0B0B0F]/75 backdrop-blur-xl p-6 sm:p-7 surface-specular">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              Production Stack
            </span>
            <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
              {hoveredSlug
                ? `Filtering: ${capabilities.find((c) => c.slug === hoveredSlug)?.name}`
                : "Hover a focus card above to cross-highlight"}
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {CORE_STACK.map((tool) => {
              const lower = tool.toLowerCase();
              const isMatch =
                !highlightedStack ||
                highlightedStack.has(lower) ||
                Array.from(highlightedStack).some(
                  (s) => s.includes(lower) || lower.includes(s)
                );

              return (
                <span
                  key={tool}
                  className={`px-3 py-1.5 rounded-full font-mono text-xs border transition-all duration-200 ${
                    highlightedStack && isMatch
                      ? "bg-cyan-500/15 border-cyan-500/50 text-cyan-700 dark:text-cyan-300 scale-[1.03]"
                      : highlightedStack && !isMatch
                      ? "bg-transparent border-black/[0.05] dark:border-white/[0.05] text-zinc-400 dark:text-zinc-600 opacity-45"
                      : "bg-black/[0.03] dark:bg-white/[0.04] border-black/[0.08] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300"
                  }`}
                >
                  {tool}
                </span>
              );
            })}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
