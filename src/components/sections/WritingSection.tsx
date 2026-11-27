"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import SpotlightCard from "@/components/ui/SpotlightCard";
import SectionHeader from "@/components/ui/SectionHeader";

export interface HomepageInsightPreview {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  minutes: number;
}

export default function WritingSection({
  insights,
}: {
  insights: HomepageInsightPreview[];
}) {
  if (!insights.length) return null;

  const [featured, ...rest] = insights;
  const recent = rest.slice(0, 4);

  return (
    <section id="section-writing" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeader
          index="06"
          eyebrow="Engineering Writing"
          title="Architecture notes from production."
          description="Deep dives into AWS serverless patterns, AI pipeline observability, cryptography, and cloud FinOps — written directly from systems built and operated."
          action={
            <div className="flex items-center gap-3">
              <a
                href="/rss.xml"
                className="px-4 py-2.5 rounded-full border border-black/10 dark:border-white/10 text-xs font-mono text-zinc-600 dark:text-zinc-400 hover:border-cyan-500/40 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                RSS
              </a>
              <Link
                href="/insights"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
              >
                <span>All {insights.length} Articles</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Featured Article (Left 5 cols) */}
          <SpotlightCard accent="cyan" as="article" className="lg:col-span-5 p-7 sm:p-8 flex flex-col">
            <div className="h-full flex flex-col justify-between gap-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-5">
                  <span className="px-2.5 py-1 rounded-full font-mono text-[10px] uppercase tracking-wider bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/25">
                    Featured Write-Up
                  </span>
                  <span className="font-mono text-xs text-zinc-500 tabular-nums">
                    {featured.minutes} min read
                  </span>
                </div>

                <time
                  dateTime={featured.date}
                  className="block font-mono text-xs text-zinc-500 mb-3"
                >
                  {featured.date}
                </time>

                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight leading-snug text-zinc-950 dark:text-white">
                  <Link
                    href={`/insights/${featured.slug}`}
                    className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                  >
                    {featured.title}
                  </Link>
                </h3>

                <p className="mt-4 text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {featured.summary}
                </p>
              </div>

              <div className="pt-5 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {featured.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-mono bg-black/[0.04] dark:bg-white/[0.05] text-zinc-600 dark:text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/insights/${featured.slug}`}
                  className="shrink-0 font-mono text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4"
                >
                  Read →
                </Link>
              </div>
            </div>
          </SpotlightCard>

          {/* Editorial List of 4 Recent Posts (Right 7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-3">
            {recent.map((post, idx) => (
              <motion.div
                key={post.slug}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <SpotlightCard accent="violet" as="article" className="p-5 sm:p-6">
                  <Link
                    href={`/insights/${post.slug}`}
                    className="group flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-zinc-500 mb-1.5">
                        <time dateTime={post.date}>{post.date}</time>
                        <span aria-hidden="true">·</span>
                        <span>{post.minutes} min read</span>
                        {post.tags[0] && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-cyan-600 dark:text-cyan-400">{post.tags[0]}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display text-base sm:text-lg font-semibold tracking-tight text-zinc-950 dark:text-zinc-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {post.summary}
                      </p>
                    </div>

                    <span className="shrink-0 self-start sm:self-center w-8 h-8 rounded-full border border-black/[0.08] dark:border-white/[0.09] flex items-center justify-center text-zinc-500 group-hover:border-cyan-500/50 group-hover:text-cyan-500 transition-all">
                      <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </span>
                  </Link>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
