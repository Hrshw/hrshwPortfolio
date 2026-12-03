import React from "react";
import ReactMarkdown from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getAllInsights,
  getInsightBySlugOrNull,
  getInsightSlugs,
} from "@/lib/insights";
import { capabilitiesForTags } from "@/lib/capabilities";
import { constructMetadata, personSchemaRef, siteMetadata } from "@/lib/metadata";
import {
  extractHeadings,
  nodeToText,
  readingTimeMinutes,
  slugifyHeading,
  wordCount,
} from "@/lib/markdown-toc";
import {
  StickyArticleToc,
  CodeBlockCopyEnhancer,
} from "@/components/insights/ArticleEnhancements";
import AuditCtaCard from "@/components/AuditCtaCard";

export const dynamic = "force-static";

export async function generateStaticParams() {
  return getInsightSlugs().map((slug) => ({ slug: slug.replace(/\.md$/, "") }));
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const post = getInsightBySlugOrNull(slug);
  if (!post) return {};

  const published = post.date;
  const modified = post.updated ?? post.date;

  const seoTitle =
    post.title.length <= 46
      ? `${post.title} | Rahul Shekhawat`
      : post.title;

  const articleOgImage = `${siteMetadata.siteUrl}/insights/${post.slug}/opengraph-image`;

  return constructMetadata({
    title: seoTitle,
    description: post.summary,
    path: `/insights/${post.slug}`,
    type: "article",
    publishedTime: published,
    modifiedTime: modified,
    tags: post.tags,
    section: post.tags[0],
    image: articleOgImage,
    imageAlt: post.title,
  });
}

const markdownComponents: Components = {
  h2: ({ children }) => (
    <h2 id={slugifyHeading(nodeToText(children))} className="scroll-mt-32">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 id={slugifyHeading(nodeToText(children))} className="scroll-mt-32">
      {children}
    </h3>
  ),
  a: ({ href, children }) => {
    const isExternal = Boolean(href && /^https?:\/\//.test(href));
    if (!isExternal) return <a href={href}>{children}</a>;
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  },
};

export default async function InsightPost({ params }: PageProps) {
  const { slug } = await params;
  const post = getInsightBySlugOrNull(slug);

  if (!post) {
    notFound();
  }

  const { title, date, updated, content, tags, summary, project } = post;
  const modified = updated ?? date;

  const postUrl = `${siteMetadata.siteUrl}/insights/${post.slug}`;
  const words = wordCount(content);
  const minutes = readingTimeMinutes(content);
  const headings = extractHeadings(content);
  const focusAreas = capabilitiesForTags(tags);

  const related = getAllInsights()
    .filter((other) => other.slug !== post.slug)
    .map((other) => ({
      ...other,
      shared: other.tags.filter((t) => tags.includes(t)).length,
    }))
    .sort((a, b) => b.shared - a.shared || (a.date < b.date ? 1 : -1))
    .slice(0, 3);

  const articleOgImage = `${siteMetadata.siteUrl}/insights/${post.slug}/opengraph-image`;
  const publishedIso = new Date(date).toISOString();
  const modifiedIso = new Date(modified).toISOString();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${postUrl}#article`,
        headline: title,
        description: summary,
        abstract: summary,
        proficiencyLevel: "Expert",
        image: [articleOgImage],
        thumbnailUrl: articleOgImage,
        datePublished: Number.isNaN(Date.parse(date)) ? date : publishedIso,
        dateModified: Number.isNaN(Date.parse(modified)) ? modified : modifiedIso,
        wordCount: words,
        timeRequired: `PT${minutes}M`,
        inLanguage: "en-US",
        articleSection: tags[0],
        keywords: tags.join(", "),
        author: personSchemaRef,
        publisher: personSchemaRef,
        isPartOf: { "@id": `${siteMetadata.siteUrl}/#website` },
        mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", ".aeo-summary"],
        },
        ...(project ? { about: { "@type": "Thing", name: project } } : {}),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${postUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteMetadata.siteUrl },
          { "@type": "ListItem", position: 2, name: "Engineering Insights", item: `${siteMetadata.siteUrl}/insights` },
          { "@type": "ListItem", position: 3, name: title, item: postUrl },
        ],
      },
    ],
  };

  return (
    <main className="w-full bg-[var(--surface-canvas)] text-[var(--text-primary)] min-h-screen pt-32 px-6 md:px-12 pb-28 overflow-x-clip">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <CodeBlockCopyEnhancer />

      <div className="max-w-6xl mx-auto">
        <nav aria-label="Breadcrumb" className="mb-10">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-500">
            <li>
              <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/insights" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
                Insights
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-zinc-800 dark:text-zinc-300 truncate max-w-[40ch]">
              {title}
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Main Article Column */}
          <div className="lg:col-span-8 xl:col-span-9 min-w-0">
            <header className="mb-10">
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.03em] mb-4 leading-tight">
                {title}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-zinc-500 font-mono text-xs sm:text-sm">
                <time dateTime={date}>{date}</time>
                {updated && updated !== date && (
                  <span className="text-zinc-400 dark:text-zinc-600">
                    (updated <time dateTime={updated}>{updated}</time>)
                  </span>
                )}
                <span aria-hidden="true">•</span>
                <span>{minutes} min read</span>
                {tags.length > 0 && (
                  <div className="flex gap-1.5 flex-wrap">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[11px] bg-black/[0.04] dark:bg-white/[0.06] border border-black/[0.07] dark:border-white/[0.08] px-2.5 py-0.5 rounded-full text-zinc-700 dark:text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </header>

            {/* Answer-First AEO Executive Summary (extractable by AI Overviews & human skimmers) */}
            <aside
              aria-label="Key engineering summary"
              className="aeo-summary mb-10 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.05] dark:bg-cyan-400/[0.05] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-[11px] uppercase tracking-[0.16em] text-cyan-700 dark:text-cyan-400">
                <span>TL;DR · Key Engineering Summary</span>
                {project && <span>System: {project}</span>}
              </div>
              <p className="text-sm sm:text-base text-zinc-800 dark:text-zinc-200 leading-relaxed">
                {summary}
              </p>
            </aside>

            {/* Mobile TOC */}
            {headings.length > 2 && (
              <nav
                aria-label="On this page"
                className="lg:hidden mb-10 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white/75 dark:bg-[#0B0B10]/80 p-5"
              >
                <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-500 mb-3">
                  On this page
                </p>
                <ol className="space-y-1.5 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.depth === 3 ? "pl-4" : ""}>
                      <a
                        href={`#${h.id}`}
                        className="text-zinc-600 dark:text-zinc-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                      >
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            )}

            <article
              className="prose prose-zinc dark:prose-invert prose-lg max-w-none
                prose-headings:font-display prose-headings:font-bold prose-headings:tracking-tight
                prose-a:text-cyan-600 dark:prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:underline
                prose-pre:bg-[#090B12] prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl
                prose-code:text-cyan-700 dark:prose-code:text-cyan-300
                prose-code:before:content-none prose-code:after:content-none"
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={markdownComponents}
              >
                {content}
              </ReactMarkdown>
            </article>

            {/* Contextual Fixed-Scope Audit / Architecture CTA */}
            <div className="mt-12">
              <AuditCtaCard slug={post.slug} tags={tags} />
            </div>

            {/* Author Box */}
            <aside className="mt-16 rounded-3xl border border-black/[0.08] dark:border-white/[0.08] bg-white/75 dark:bg-[#0B0B10]/80 p-7 sm:p-8 surface-specular">
              <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500 mb-3">
                Written by
              </p>
              <p className="font-display text-xl font-bold tracking-tight text-zinc-950 dark:text-white mb-2">
                Rahul Singh Shekhawat
              </p>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed mb-5">
                Full-Stack &amp; Cloud Engineer in Mumbai, India. I build production systems on AWS — serverless architecture, Node.js backends, and AI-powered SaaS — and document the trade-offs behind them.
              </p>
              <div className="flex flex-wrap gap-4 text-xs font-mono">
                <Link href="/specialization" className="text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4">
                  Technical focus areas
                </Link>
                <a
                  href="https://github.com/Hrshw"
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-zinc-700 dark:text-zinc-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  GitHub ↗
                </a>
                <a
                  href="https://www.linkedin.com/in/rahul-singh-shekhawat-b4ba481ab"
                  target="_blank"
                  rel="me noopener noreferrer"
                  className="text-zinc-700 dark:text-zinc-300 hover:text-cyan-600 dark:hover:text-cyan-400"
                >
                  LinkedIn ↗
                </a>
                <Link href="/contact" className="text-zinc-700 dark:text-zinc-300 hover:text-cyan-600 dark:hover:text-cyan-400">
                  Get in touch
                </Link>
              </div>
            </aside>

            {focusAreas.length > 0 && (
              <section className="mt-10">
                <h2 className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500 mb-3.5">
                  Related focus areas
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {focusAreas.map((area) => (
                    <li key={area.slug}>
                      <Link
                        href={`/specialization/${area.slug}`}
                        className="inline-flex items-center px-4 py-2 rounded-full border border-black/10 dark:border-white/10 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                      >
                        {area.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {related.length > 0 && (
              <section className="mt-14">
                <h2 className="font-display text-2xl font-bold tracking-tight mb-6">More writing</h2>
                <div className="space-y-4">
                  {related.map((other) => (
                    <article
                      key={other.slug}
                      className="group relative border-l-2 border-black/10 dark:border-white/10 pl-5 hover:border-cyan-500 transition-colors"
                    >
                      <time dateTime={other.date} className="text-xs font-mono text-zinc-500 mb-1 block">
                        {other.date}
                      </time>
                      <h3 className="font-display text-lg font-semibold mb-1 text-zinc-950 dark:text-zinc-100">
                        <Link
                          href={`/insights/${other.slug}`}
                          className="group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors"
                        >
                          {other.title}
                          <span className="absolute inset-0" />
                        </Link>
                      </h3>
                      <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {other.summary}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-14 flex flex-wrap gap-5 items-center font-mono text-xs">
              <Link href="/insights" className="text-zinc-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">
                ← All Engineering Insights
              </Link>
              <a
                href={`mailto:rahulsinghpilani7@gmail.com?subject=${encodeURIComponent(`Re: ${title}`)}`}
                className="text-zinc-500 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
              >
                Discuss this post
              </a>
            </div>
          </div>

          {/* Sticky Desktop TOC Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 xl:col-span-3">
            <StickyArticleToc headings={headings} />
          </aside>
        </div>
      </div>
    </main>
  );
}
