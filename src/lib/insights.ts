import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const insightsDirectory = path.join(process.cwd(), 'content/insights');

export type InsightData = {
  slug: string;
  title: string;
  /** Original publication date, `YYYY-MM-DD` from frontmatter. */
  date: string;
  /**
   * Optional `updated` frontmatter field for posts that have been revised.
   * Used for `dateModified` and the sitemap's `lastModified` — never faked with
   * the build timestamp.
   */
  updated?: string;
  summary: string;
  tags: string[];
  project?: string;
  draft?: boolean;
  content: string;
};

export function getInsightSlugs() {
  if (!fs.existsSync(insightsDirectory)) {
    return [];
  }
  return fs.readdirSync(insightsDirectory).filter((f) => f.endsWith('.md'));
}

export function getInsightBySlug(slug: string): InsightData {
  const realSlug = slug.replace(/\.md$/, '');
  const fullPath = path.join(insightsDirectory, `${realSlug}.md`);
  const fileContents = fs.readFileSync(fullPath, 'utf8');

  const { data, content } = matter(fileContents);

  return {
    slug: realSlug,
    title: data.title,
    date: data.date,
    updated: data.updated,
    summary: data.summary,
    tags: data.tags || [],
    project: data.project,
    draft: Boolean(data.draft),
    content,
  };
}

/**
 * Null-safe lookup. `getInsightBySlug` throws when the file is missing, which
 * turns an unknown /insights/<slug> URL into a 500. Callers that render pages
 * use this instead so they can return a real 404. Draft entries are hidden in
 * production builds.
 */
export function getInsightBySlugOrNull(slug: string): InsightData | null {
  try {
    const post = getInsightBySlug(slug);
    if (post.draft && process.env.NODE_ENV === 'production') return null;
    return post;
  } catch {
    return null;
  }
}

export interface InsightCard {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  summary: string;
  tags: string[];
  project?: string;
}

/**
 * Resolve a specific, ordered list of insight slugs into list-view cards.
 * Used to build the topic clusters on the technical focus-area pages.
 * Unknown or draft slugs are skipped rather than throwing.
 */
export function getInsightCards(slugs: string[]): InsightCard[] {
  return slugs.flatMap((slug) => {
    const insight = getInsightBySlugOrNull(slug);
    if (!insight) return [];
    return [
      {
        slug: insight.slug,
        title: insight.title,
        date: insight.date,
        updated: insight.updated,
        summary: insight.summary,
        tags: insight.tags,
        project: insight.project,
      },
    ];
  });
}

export function getAllInsights(): Omit<InsightData, 'content'>[] {
  const slugs = getInsightSlugs();
  const insights = slugs
    .map((slug) => {
      const data = getInsightBySlug(slug);
      return {
        slug: data.slug,
        title: data.title,
        date: data.date,
        updated: data.updated,
        summary: data.summary,
        tags: data.tags,
        project: data.project,
        draft: data.draft,
      };
    })
    .filter((post) => !post.draft)
    .sort((post1, post2) => (post1.date > post2.date ? -1 : 1));
  return insights;
}
