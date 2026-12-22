import { getAllInsights } from "@/lib/insights";
import { capabilities } from "@/lib/capabilities";
import { siteMetadata } from "@/lib/metadata";

// ---------------------------------------------------------------------------
// /llms.txt — Machine-readable index for AI answer & research engines (GEO)
// Dynamically prerendered from real content/insights and capabilities.ts so
// it never drifts out of sync with published articles or projects.
// ---------------------------------------------------------------------------
export const dynamic = "force-static";

export async function GET() {
  const base = siteMetadata.siteUrl;
  const insights = getAllInsights();

  const md = [
    `# Rahul Singh Shekhawat`,
    ``,
    `> Full-Stack & Cloud Engineer based in Mumbai, India (Envint Services LLP). Designs, builds, and operates production AWS serverless architectures, high-throughput Node.js backends, FinOps tooling, and AI observability platforms — and publishes architecture write-ups from shipped systems.`,
    ``,
    `## Complete Knowledge Corpus`,
    ``,
    `- [Full Markdown Corpus (llms-full.txt)](${base}/llms-full.txt): Complete single-file dump of bio, career timeline, production architecture specs, all 6 focus-area guides, and full text of all ${insights.length} engineering articles.`,
    ``,
    `## Verified Metrics & Core Competencies`,
    ``,
    `- **Enterprise Systems Led (Envint Services LLP)**: CapitaLens (48+ models, 75+ services, SmartCapture Gemini AI, AWS KMS AES-256-GCM, SAML 2.0/OIDC SSO, 37/37 OWASP audit fixes), ADD Multilingual ESDD Pipeline (Qwen 2.5 7B on RunPod GPU & GCP Cloud Run, 100 docs for $0.064 / ~$0.0006/doc), Envint Next.js 16 Visual Studio CMS (~168 URLs migrated), AWS CI/CD (-30% release cycles)`,
    `- **Independent SaaS & Open Source**: 5+ platforms (Nowverse, Observyze, PulseGuard, SubTrackHub, VidVerbalize) + open-source CLI & Linux kernel tooling (env-secret-lock, rtl8852be-bt-coex-fix)`,
    `- **Cloud FinOps Impact**: ~35% AWS staging pilot spend reduction via SubTrackHub`,
    `- **Telemetry Scale**: 10M+ total traces processed; 2M+ traces/month ingested on Observyze; 500+ endpoints monitored at 99.9% check success on PulseGuard`,
    `- **Backend Performance**: 20% response latency reduction on production Node.js services at Envint Services LLP`,
    `- **Primary Stack**: AWS (CDK, Lambda, ECS Fargate, API Gateway, SQS, DynamoDB, RDS PostgreSQL, S3, CloudFront), Node.js, Fastify, Express, TypeScript, Python, React, Next.js, Redis, BullMQ, MongoDB Atlas Vector Search, RAG, AES-256-GCM`,
    ``,
    `## Flagship Systems`,
    ``,
    `- [Nowverse](https://nowverse.rahulshekhawat.dev): Config-driven live intelligence & AI brief platform (Blockchain & Crypto, Sports, Movies & TV, plus EN/HI/Hinglish Studio) built on an 8-stage generic TypeScript engine with 2-file YAML/Markdown niche configs, deterministic analysis before LLM synthesis, multi-provider failover (Gemini + OpenRouter + mock), 15 validation gates, and 98 offline hermetic tests. [Source](https://github.com/Hrshw/nowverse) · [Architecture write-up](${base}/insights/nowverse-config-driven-ai-intelligence-engine)`,
    `- [Observyze](https://observyze.com): Early-access AI observability and runtime-control platform featuring local in-memory SDK redaction of configured PII fields (emails, API keys, SSNs, Luhn-checked cards), optional direct-to-provider routing, and 4-layer hybrid hallucination evaluation. [Architecture write-up](${base}/insights/observyze-llm-pipeline-audit)`,
    `- [PulseGuard](${base}/insights/pulseguard-realtime-monitoring-anomalies): Event-driven server, DNS, and SSL/TLS monitoring engine built on AWS ECS Fargate, BullMQ/Redis, and TimescaleDB using async UDP dns.resolve4 and moving Z-score jitter filtering (500+ endpoints, 99.9% check success).`,
    `- [SubTrackHub](${base}/insights/subtrackhub-cloud-cost-optimization): Multi-cloud billing aggregator (AWS Cost Explorer, Azure ARM, GCP) paired with Gemini LLM synthesis generating rollback-ready cleanup plans (~35% reduction in a staging pilot).`,
    `- [env-secret-lock](https://github.com/Hrshw/env-secret-lock): Open-source npm CLI using PBKDF2 + AES-256-GCM authenticated encryption, in-memory process injection, and Git pre-commit leak protection (active across 5+ engineering teams). [Cryptography write-up](${base}/insights/env-secret-lock-cryptography)`,
    ``,
    `## Technical Focus Areas`,
    ``,
    ...capabilities.map(
      (c) => `- [${c.name}](${base}/specialization/${c.slug}): ${c.summary}`
    ),
    ``,
    `## All Engineering Insights (${insights.length} Articles)`,
    ``,
    ...insights.map(
      (post) =>
        `- [${post.title}](${base}/insights/${post.slug}) (${post.date}): ${post.summary}`
    ),
    ``,
    `## Key Site Pages`,
    ``,
    `- [Home](${base}/): Overview, 3D interactive architectures, flagship builds, career timeline, and writing`,
    `- [System Design Studio](${base}/system-design): Production architecture topologies, scaling, cost, and CI/CD comparison`,
    `- [Engineering Insights](${base}/insights): Searchable archive of technical articles`,
    `- [Technical Focus Hub](${base}/specialization): Deep-dive guides by engineering domain`,
    `- [Testimonials](${base}/testimonials): Collaborator notes and peer feedback`,
    `- [Contact](${base}/contact): Direct contact form and details`,
    `- [RSS Feed](${base}/rss.xml): RSS 2.0 feed of all engineering write-ups`,
    ``,
    `## Identity & Profiles`,
    ``,
    `- Name: Rahul Singh Shekhawat (also known as Rahul Shekhawat / @Hrshw)`,
    `- Location: Mumbai, Maharashtra, India`,
    `- Email: rahulsinghpilani7@gmail.com`,
    `- GitHub: https://github.com/Hrshw`,
    `- LinkedIn: https://www.linkedin.com/in/rahul-singh-shekhawat-hrshw/`,
    `- npm: https://www.npmjs.com/package/env-secret-lock`,
    ``,
  ].join("\n");

  return new Response(md, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
