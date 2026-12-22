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
    `LinkedIn: https://www.linkedin.com/in/rahul-singh-shekhawat-hrshw/`,
    ``,
    `---`,
    ``,
    `## Career Timeline`,
    ``,
    `- **Full-Stack Developer — Envint Services LLP (Nov 2023 – Present)**:`,
    `  - *CapitaLens (Backend, AI & Security Lead)*: 48+ Mongoose models, 75+ domain services (SFDR/BRSR/ISSB/AIMM, GHG Scope 1–3), SmartCapture AI & AI Portfolio Analyst on Google Gemini (prefix caching, Redis AI caching, Atlas Vector RAG), per-tenant AWS KMS AES-256-GCM envelope encryption, SAML 2.0/OIDC SSO, TOTP 2FA, and 4-phase OWASP security audit remediating 37/37 findings (10/10 Critical, 15/15 High; 151/151 Jest security tests passing).`,
    `  - *ADD — Automated Due Diligence (Backend & AI Architect)*: Polyglot Node.js/Express + Python FastAPI + containerized Qwen 2.5 7B (RunPod Serverless GPU & Ollama on GCP Cloud Run), multilingual OCR & translation across EN/HI/MR/KN (GCP Vision, Translate v3 SHA-256 Redis cache + $0 English fast-path), benchmarked at 100 docs end-to-end (~61s OCR/mapping, ~73s deep extraction) for $0.064 total GPU cost (~$0.0006/doc).`,
    `  - *Envint Public Website & Visual Studio CMS (Sole Full-Stack Developer)*: Next.js 16 + React 19 + Drizzle ORM + Neon Serverless Postgres + Upstash Redis + @dnd-kit Visual Studio page builder migrating ~168 URLs with zero-redeploy ISR and SEO/AEO/GEO telemetry.`,
    `  - *Cloud Infrastructure & Data Ops*: AWS CodePipeline/CodeBuild/CodeDeploy (-30% release cycles), DynamoDB optimization (+15% retrieval), GCP Cloud Run, Athena, QuickSight.`,
    `- **Software Engineer Intern — Finquant Technologies Pvt Ltd (Aug 2023 – Sep 2023)**: Resolved 100+ bugs across ASP.NET/C#/JS web platforms and built a cross-platform React Native jewelry marketplace mobile app.`,
    `- **Full-Stack Web Developer Intern — PIEDS BITS Pilani (DEDSO, 2023)**: Rebuilt backend services for an event management platform with multi-step MongoDB submission workflows.`,
    `- **Backend Developer Intern — PIEDS BITS Pilani (DreamSync, 2023)**: Built serverless secure media storage on AWS S3 & Lambda issuing 150+ pre-signed URLs daily.`,
    `- **Independent Full-Stack Engineer (2022 – 2024)**: Shipped 10+ production client applications using Node.js, React, MongoDB, JWT auth, and AWS.`,
    `- **Education**: B.S. in Computer Science — BITS Pilani (2026); Advanced Diploma in Computer Programming (2021).`,
    ``,
    `---`,
    ``,
    `## Production System Architecture Matrix`,
    ``,
    `| System | Domain | Core Stack | Scaling & Reliability Pattern | Measurable Impact |`,
    `| :--- | :--- | :--- | :--- | :--- |`,
    `| Nowverse (https://nowverse.rahulshekhawat.dev) | Config-Driven Live Data & Validated AI Briefs | Next.js 15, TypeScript, Ajv, PostgreSQL (RLS), Vitest, Polar | 2-file YAML/Markdown niche configs, SSRF allowlists, deterministic TS metrics computed before LLM, multi-provider failover with circuit breakers, 15 validation gates | 3 live niches · 98 offline hermetic tests · zero-edit core expansion proof |`,
    `| Observyze (https://observyze.com) | AI Observability & Runtime Control (Early Access) | Next.js, Node.js, DynamoDB, MongoDB, Native SDK | Local in-memory SDK redaction of configured PII fields + optional direct-to-provider routing, async buffered trace ingestion, 4-layer hybrid hallucination evaluator | 2M+ traces/month · 70% faster debugging |`,
    `| PulseGuard | Real-Time Uptime & SSL Monitoring | AWS ECS Fargate, BullMQ/Redis, TimescaleDB, Node.js | Overrode libuv DNS bottleneck via async UDP dns.resolve4, queue-depth Fargate Spot auto-scaling, moving Z-score jitter suppression | 500+ endpoints · 99.9% check success · up to 70% Spot savings |`,
    `| SubTrackHub | Multi-Cloud FinOps Optimizer | AWS Cost Explorer, Azure ARM, GCP, BullMQ, MongoDB, Gemini AI | Rate-paced cron sweeps, 14-day hourly compaction, rotated Gemini API keys, rollback-safe cleanup proposals | ~35% staging pilot reduction |`,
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
      `**Q&A**:`,
      ...cap.faqs.flatMap((f) => [`- **Q: ${f.question}**`, `  ${f.answer}`]),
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
