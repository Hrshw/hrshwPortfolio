"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import SpotlightCard from "@/components/ui/SpotlightCard";

export interface InsightListItem {
  slug: string;
  title: string;
  date: string;
  summary: string;
  tags: string[];
  minutes: number;
}

/**
 * Isolated query-param reader so the parent article list renders ALL published
 * `<a href="/insights/...">` links directly in server-generated HTML without
 * hitting a `<Suspense>` fallback.
 */
function InsightsQuerySync({ onQuery }: { onQuery: (q: string) => void }) {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";

  useEffect(() => {
    if (q) onQuery(q);
  }, [q, onQuery]);

  return null;
}

export default function InsightsBrowser({ items }: { items: InsightListItem[] }) {
  const [selectedTag, setSelectedTag] = useState<string>("All");
  const [search, setSearch] = useState("");

  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      for (const t of item.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return [
      "All",
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([tag]) => tag),
    ];
  }, [items]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const tagOk = selectedTag === "All" || item.tags.includes(selectedTag);
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return tagOk && qOk;
    });
  }, [items, selectedTag, search]);

  return (
    <div>
      <Suspense fallback={null}>
        <InsightsQuerySync onQuery={setSearch} />
      </Suspense>

      {/* Search + Tag Filter Bar */}
      <div className="mb-10 space-y-4">
        <div className="relative max-w-md">
          <svg
            className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            id="insights-search"
            name="insights-search"
            type="text"
            aria-label="Filter articles by topic, stack, or title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter articles by topic, stack, or title..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full border border-black/10 dark:border-white/10 bg-white/75 dark:bg-[#0B0B10]/80 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none focus:border-cyan-500/60"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {topTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedTag(tag)}
                className={`px-3.5 py-1.5 rounded-full font-mono text-xs border transition-colors ${
                  active
                    ? "bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 border-zinc-950 dark:border-white font-semibold"
                    : "bg-black/[0.03] dark:bg-white/[0.04] border-black/[0.08] dark:border-white/[0.08] text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/40"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Article Cards — all published links present in initial SSR HTML */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center rounded-3xl border border-dashed border-black/15 dark:border-white/15 font-mono text-sm text-zinc-600 dark:text-zinc-400">
          No write-ups match &ldquo;{search || selectedTag}&rdquo;.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((insight) => (
            <SpotlightCard key={insight.slug} accent="cyan" as="article" className="p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs text-zinc-600 dark:text-zinc-400 mb-3">
                <div className="flex items-center gap-2">
                  <time dateTime={insight.date}>{insight.date}</time>
                  <span aria-hidden="true">·</span>
                  <span>{insight.minutes} min read</span>
                </div>
                <Link
                  href={`/insights/${insight.slug}`}
                  className="text-cyan-700 dark:text-cyan-400 hover:underline underline-offset-4"
                >
                  Read article →
                </Link>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2.5">
                <Link
                  href={`/insights/${insight.slug}`}
                  className="hover:text-cyan-700 dark:hover:text-cyan-400 transition-colors"
                >
                  {insight.title}
                </Link>
              </h2>

              <p className="text-sm sm:text-[15px] text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {insight.summary}
              </p>

              {insight.tags.length > 0 && (
                <div className="flex gap-1.5 mt-4 flex-wrap">
                  {insight.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-[11px] font-mono bg-black/[0.04] dark:bg-white/[0.05] border border-black/[0.06] dark:border-white/[0.07] px-2.5 py-0.5 rounded-full text-zinc-700 dark:text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </SpotlightCard>
          ))}
        </div>
      )}
    </div>
  );
}
