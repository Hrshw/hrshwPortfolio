import { getAllInsights, getInsightBySlugOrNull } from "@/lib/insights";
import { capabilities } from "@/lib/capabilities";
import { siteMetadata } from "@/lib/metadata";

// ---------------------------------------------------------------------------
// /llms-full.txt — Complete single-file Markdown knowledge corpus for GEO
// Gives AI agents (ChatGPT Search, Perplexity, Claude, Gemini) clean, full-text
// access to every production architecture spec, focus guide, and article.
// ---------------------------------------------------------------------------
export const dynamic = "force-static";

export async function GET() {
  const base = siteMetadata.siteUrl;
  const allMeta = getAllInsights();
  const fullPosts = allMeta
    .map((m) => getInsightBySlugOrNull(m.slug))
    .filter((p): p is NonNullable<typeof p> => p !== null);

  const sections: string[] = [
    `# Rahul Singh Shekhawat — Complete Engineering Knowledge Corpus`,
    ``,
    `Canonical URL: ${base}`,
    `Index file: ${base}/llms.txt`,
    `Author: Rahul Singh Shekhawat (Rahul Shekhawat · @Hrshw)`,
    `Role: Full-Stack & Cloud Engineer (Envint Services LLP, Mumbai, India)`,
    `Email: rahulsinghpilani7@gmail.com`,
    `GitHub: https://github.com/Hrshw`,
    `LinkedIn: https://www.linkedin.com/in/rahul-singh-shekhawat-b4ba481ab`,
    ``,
    `---`,
    ``,
    `## Career Timeline`,
    ``,
    `- **Full-Stack Developer — Envint Services LLP (Nov 2023 – Present)**: Architected scalable Node.js & Express.js REST APIs (+20% backend performance improvement), managed AWS infrastructure (EC2, S3, Lambda) & CI/CD pipelines, and integrated LLMs with RAG and MongoDB Atlas Vector Search.`,
    `- **Software Engineer Intern — Finquant Technologies Pvt Ltd (Aug 2023 – Sep 2023)**: Resolved 100+ bugs across ASP.NET/C#/JS web platforms and built a cross-platform React Native jewelry marketplace mobile app.`,
    `- **Full-Stack Web Developer Intern — PIEDS BITS Pilani (DEDSO, 2023)**: Rebuilt backend services for an event management platform with multi-step MongoDB submission workflows.`,
    `- **Backend Developer Intern — PIEDS BITS Pilani (DreamSync, 2023)**: Built serverless secure media storage on AWS S3 & Lambda issuing 150+ pre-signed URLs daily.`,
    `- **Independent Full-Stack Engineer (2022 – 2024)**: Shipped 10+ production client applications using Node.js, React, MongoDB, JWT auth, and AWS.`,
    ``,
    `---`,
    ``,
    `## Production System Architecture Matrix`,
    ``,
    `| System | Domain | Core Stack | Scaling & Reliability Pattern | Measurable Impact |`,
    `| :--- | :--- | :--- | :--- | :--- |`,
    `| Observyze (https://observyze.com) | AI Observability & Governance | Next.js, Node.js, DynamoDB, MongoDB, Native SDK | Local in-memory PII scrubbing + direct proxy bypass, async buffered trace ingestion, 4-layer hybrid hallucination evaluator | 2M+ traces/month · 70% faster debugging · GDPR zero-trust |`,
    `| PulseGuard | Real-Time Uptime & SSL Monitoring | AWS ECS Fargate, BullMQ/Redis, TimescaleDB, Node.js | Overrode libuv DNS bottleneck via async UDP dns.resolve4, queue-depth Fargate Spot auto-scaling, moving Z-score jitter suppression | 500+ endpoints · 99.9% check success · up to 70% Spot savings |`,
    `| SubTrackHub | Multi-Cloud FinOps Optimizer | AWS Cost Explorer, Azure ARM, GCP, BullMQ, MongoDB, Gemini AI | Rate-paced cron sweeps, 14-day hourly compaction, rotated Gemini API keys, rollback-safe cleanup proposals | 35% average AWS spend reduction |`,
    `| env-secret-lock (npm/GitHub) | Developer Security CLI | Node.js, TypeScript, PBKDF2, AES-256-GCM, Git Hooks | Authenticated local encryption, in-memory process secret injection, automated pre-commit plaintext blocker | Production adoption across 5+ engineering teams |`,
    ``,
    `---`,
    ``,
    `## Technical Focus Area Guides`,
    ``,
  ];

  for (const cap of capabilities) {
    sections.push(
      `### ${cap.name} (${base}/specialization/${cap.slug})`,
      ``,
      cap.intro,
      ``,
      `**Metrics**: ${cap.metrics.map((m) => `${m.value} (${m.label})`).join(" · ")}`,
      `**Stack**: ${cap.stack.join(", ")}`,
      ``,
      ...cap.approach.flatMap((a) => [`#### ${a.heading}`, ``, a.body, ``]),
      `**Production Patterns**:`,
      ...cap.patterns.map((p) => `- ${p}`),
      ``
    );
  }

  sections.push(`---`, ``, `## Complete Engineering Insights Archive (${fullPosts.length} Articles)`, ``);

  for (const post of fullPosts) {
    sections.push(
      `### ${post.title}`,
      `URL: ${base}/insights/${post.slug}`,
      `Published: ${post.date}${post.updated ? ` (Updated: ${post.updated})` : ""}`,
      `Tags: ${post.tags.join(", ")}`,
      `Summary: ${post.summary}`,
      ``,
      post.content.trim(),
      ``,
      `---`,
      ``
    );
  }

  return new Response(sections.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
