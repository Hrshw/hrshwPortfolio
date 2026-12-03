import React, { Suspense } from "react";
import Link from "next/link";
import { getAllInsights, getInsightBySlugOrNull } from "@/lib/insights";
import { capabilities } from "@/lib/capabilities";
import { readingTimeMinutes } from "@/lib/markdown-toc";
import { constructMetadata, ogImageUrl, personSchemaRef, siteMetadata } from "@/lib/metadata";
import InsightsBrowser from "@/components/insights/InsightsBrowser";

export const metadata = constructMetadata({
  title: "AWS, Node.js & LLM Engineering Guides | Rahul Singh Shekhawat",
  description:
    "Technical deep dives into cloud architecture, system design breakdowns, AWS serverless patterns, Node.js performance, and AI engineering — from real production builds.",
  path: "/insights",
  image: ogImageUrl({ title: "Engineering Insights", eyebrow: "Writing" }),
});

export default function InsightsPage() {
  const insights = getAllInsights().map((item) => {
    const full = getInsightBySlugOrNull(item.slug);
    return {
      slug: item.slug,
      title: item.title,
      date: item.date,
      summary: item.summary,
      tags: item.tags,
      minutes: full ? readingTimeMinutes(full.content) : 5,
    };
  });

  const insightsJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteMetadata.siteUrl}/insights#collection`,
        url: `${siteMetadata.siteUrl}/insights`,
        name: "Engineering Insights",
        description:
          "Technical write-ups on cloud architecture, serverless patterns, Node.js performance, and AI engineering.",
        inLanguage: "en-US",
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        author: personSchemaRef,
        mainEntity: {
          "@type": "ItemList",
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          numberOfItems: insights.length,
          itemListElement: insights.map((insight, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${siteMetadata.siteUrl}/insights/${insight.slug}`,
            name: insight.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${siteMetadata.siteUrl}/insights#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteMetadata.siteUrl },
          { "@type": "ListItem", position: 2, name: "Engineering Insights", item: `${siteMetadata.siteUrl}/insights` },
        ],
      },
    ],
  };

  return (
    <main className="w-full bg-[var(--surface-canvas)] text-[var(--text-primary)] min-h-screen pt-32 pb-28 px-6 md:px-12 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(insightsJsonLd) }}
      />

      <div className="max-w-5xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-8">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
            <li>
              <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-zinc-800 dark:text-zinc-300">
              Engineering Insights
            </li>
          </ol>
        </nav>

        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-[-0.035em] mb-4">
          Engineering Insights.
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 text-lg max-w-2xl mb-6 leading-relaxed">
          Deep dives into cloud topologies, production bottlenecks, cryptography, and AI observability from shipped systems.
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs font-mono mb-10">
          <a
            href="/rss.xml"
            className="text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4"
          >
            RSS feed
          </a>
          <span className="text-zinc-400 dark:text-zinc-600" aria-hidden="true">•</span>
          <Link
            href="/specialization"
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
          >
            Technical focus areas
          </Link>
        </div>

        <section className="mb-12">
          <h2 className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500 mb-3.5">
            Browse by focus area
          </h2>
          <ul className="flex flex-wrap gap-2">
            {capabilities.map((capability) => (
              <li key={capability.slug}>
                <Link
                  href={`/specialization/${capability.slug}`}
                  className="inline-flex items-center px-3.5 py-1.5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.08] dark:border-white/[0.08] rounded-full text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                >
                  {capability.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <Suspense fallback={<div className="py-10 font-mono text-xs text-zinc-500">Loading articles…</div>}>
          <InsightsBrowser items={insights} />
        </Suspense>
      </div>
    </main>
  );
}
