import { MetadataRoute } from "next";

export const dynamic = "force-static";

const DISALLOWED = ["/admin", "/api", "/hire"];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://rahulshekhawat.dev";

  // Explicitly welcome both traditional search crawlers and real-time AI
  // search / citation retrieval bots (AEO + GEO visibility) while keeping
  // admin, API, and private /hire routes strictly disallowed.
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
