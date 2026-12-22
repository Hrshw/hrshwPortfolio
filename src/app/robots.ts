import { MetadataRoute } from "next";

export const dynamic = "force-static";

// Keep /api disallowed from crawl. Per Google Search Central documentation
// ("Block Search indexing with noindex"), private HTML routes (/admin, /hire)
// must NOT be blocked in robots.txt so crawlers can fetch and obey their
// X-Robots-Tag: noindex, nofollow headers and <meta name="robots"> tags.
// All admin data endpoints live under /api and require Bearer authentication.
const DISALLOWED = ["/api"];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rahulshekhawat.dev";

  // Explicitly welcome both traditional search crawlers and real-time AI
  // search / citation retrieval bots (AEO + GEO visibility) while keeping
  // API routes disallowed and private routes excluded via noindex headers.
  const allowedBots = [
    "Googlebot",
    "Bingbot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "Claude-SearchBot",
    "ClaudeBot",
    "Google-Extended",
    "Applebot-Extended",
  ];

  return {
    rules: [
      ...allowedBots.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: DISALLOWED,
      })),
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOWED,
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
