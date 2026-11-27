import { MetadataRoute } from "next";
import { getAllInsights } from "@/lib/insights";
import { capabilities } from "@/lib/capabilities";
import { ogImageUrl } from "@/lib/metadata";

export const dynamic = "force-static";

function contentDate(value?: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rahulshekhawat.dev";
  const allInsights = getAllInsights();
  const latestInsightDate = contentDate(allInsights[0]?.updated ?? allInsights[0]?.date);

  const insightUrls: MetadataRoute.Sitemap = allInsights.map((post) => ({
    url: `${baseUrl}/insights/${post.slug}`,
    lastModified: contentDate(post.updated ?? post.date),
    changeFrequency: "monthly",
    priority: 0.85,
    images: [
      ogImageUrl({
        title: post.title,
        eyebrow: post.tags[0] ?? "Engineering Insights",
      }),
    ],
  }));

  const specializationUrls: MetadataRoute.Sitemap = capabilities.map((capability) => ({
    url: `${baseUrl}/specialization/${capability.slug}`,
    changeFrequency: "monthly",
    priority: 0.85,
    images: [
      ogImageUrl({
        title: `${capability.h1} ${capability.h1Accent}`,
        eyebrow: capability.name,
      }),
    ],
  }));

  return [
    {
      url: baseUrl,
      lastModified: latestInsightDate,
      changeFrequency: "weekly",
      priority: 1,
      images: [`${baseUrl}/og-image.png`, `${baseUrl}/rahul.webp`],
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: latestInsightDate,
      changeFrequency: "weekly",
      priority: 0.9,
      images: [ogImageUrl({ title: "Engineering Insights", eyebrow: "Writing" })],
    },
    ...insightUrls,
    {
      url: `${baseUrl}/specialization`,
      changeFrequency: "monthly",
      priority: 0.9,
      images: [ogImageUrl({ title: "Technical focus areas", eyebrow: "Engineering" })],
    },
    ...specializationUrls,
    {
      url: `${baseUrl}/system-design`,
      changeFrequency: "monthly",
      priority: 0.9,
      images: [ogImageUrl({ title: "Cloud architecture and system design", eyebrow: "Engineering" })],
    },
    {
      url: `${baseUrl}/testimonials`,
      changeFrequency: "weekly",
      priority: 0.8,
      images: [ogImageUrl({ title: "What collaborators say", eyebrow: "Testimonials" })],
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "yearly",
      priority: 0.7,
      images: [ogImageUrl({ title: "Get in touch", eyebrow: "Contact" })],
    },
  ];
}
