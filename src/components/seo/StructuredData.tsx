import React from "react";
import { ogImageUrl, siteMetadata } from "@/lib/metadata";

// ---------------------------------------------------------------------------
// Homepage Connected Entity Graph (JSON-LD @graph)
//
// Optimized for SEO + AEO + GEO:
//  - Emits `ProfilePage` + `Person` + `WebSite` (with real working SearchAction)
//    + all 4 production SoftwareApplication/SoftwareSourceCode entities linked
//    via stable `@id` references.
//  - Disambiguates `knowsAbout` topics using canonical Wikidata `sameAs` URIs
//    so Google Knowledge Graph and LLM entity resolvers map Rahul unambiguously.
//  - Strictly mirrors visible homepage content (zero hidden/fake claims).
// ---------------------------------------------------------------------------

const SITE_URL = siteMetadata.siteUrl;
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PROFILE_PAGE_ID = `${SITE_URL}/#profilepage`;

const KNOWLEDGE_TOPICS = [
  { name: "Amazon Web Services", sameAs: "https://www.wikidata.org/wiki/Q1047510" },
  { name: "Serverless computing", sameAs: "https://www.wikidata.org/wiki/Q28136841" },
  { name: "Cloud computing", sameAs: "https://www.wikidata.org/wiki/Q483639" },
  { name: "Node.js", sameAs: "https://www.wikidata.org/wiki/Q756100" },
  { name: "TypeScript", sameAs: "https://www.wikidata.org/wiki/Q978185" },
  { name: "Next.js", sameAs: "https://www.wikidata.org/wiki/Q56062435" },
  { name: "React", sameAs: "https://www.wikidata.org/wiki/Q19399674" },
  { name: "Large language models", sameAs: "https://www.wikidata.org/wiki/Q115305900" },
  { name: "Retrieval-augmented generation", sameAs: "https://www.wikidata.org/wiki/Q123338998" },
  { name: "AI Observability", sameAs: "https://www.wikidata.org/wiki/Q17072716" },
  { name: "Cloud FinOps & Cost Optimization" },
  { name: "Distributed System Design" },
  { name: "AES-256-GCM Cryptography", sameAs: "https://www.wikidata.org/wiki/Q4654231" },
];

const graph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": PROFILE_PAGE_ID,
      url: SITE_URL,
      name: siteMetadata.title,
      description: siteMetadata.description,
      inLanguage: "en-US",
      isPartOf: { "@id": WEBSITE_ID },
      mainEntity: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
      speakable: {
        "@type": "SpeakableSpecification",
        cssSelector: ["h1", "#section-about p"],
      },
    },
    {
      "@type": "Person",
      "@id": PERSON_ID,
      name: "Rahul Singh Shekhawat",
      alternateName: ["Rahul Shekhawat", "Hrshw"],
      jobTitle: "Full-Stack & Cloud Engineer",
      url: SITE_URL,
      mainEntityOfPage: { "@id": PROFILE_PAGE_ID },
      image: {
        "@type": "ImageObject",
        url: `${SITE_URL}/rahul-3d-holo-hd.webp`,
        width: 1536,
        height: 2048,
      },
      alumniOf: {
        "@type": "CollegeOrUniversity",
        name: "Birla Institute of Technology & Science, Pilani",
      },
      email: "mailto:rahulsinghpilani7@gmail.com",
      worksFor: {
        "@type": "Organization",
        name: "Envint Services LLP",
      },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      sameAs: [
        "https://github.com/Hrshw",
        "https://www.linkedin.com/in/rahul-singh-shekhawat-b4ba481ab",
        "https://www.instagram.com/hr.shw/",
        "https://observyze.com",
        "https://www.npmjs.com/package/env-secret-lock",
      ],
      description: siteMetadata.description,
      knowsLanguage: ["en", "hi"],
      hasOccupation: {
        "@type": "Occupation",
        name: "Full-Stack & Cloud Engineer",
        occupationLocation: {
          "@type": "City",
          name: "Mumbai",
        },
        skills:
          "AWS (KMS, EC2, S3, Lambda, SES, CodePipeline, CodeDeploy, DynamoDB, Athena, QuickSight), Google Cloud (Cloud Run, Cloud Vision OCR, Translation v3), RunPod Serverless GPU, Qwen 2.5 7B, Google Gemini API, RAG, MongoDB Atlas Vector Search, Node.js, TypeScript, Python FastAPI, React 19, Next.js 16, Drizzle ORM, Neon PostgreSQL, Redis, Socket.IO, AES-256-GCM, SAML 2.0, OIDC, Docker",
      },
      knowsAbout: KNOWLEDGE_TOPICS.map((t) => ({
        "@type": "Thing",
        name: t.name,
        ...(t.sameAs ? { sameAs: t.sameAs } : {}),
      })),
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      name: siteMetadata.name,
      alternateName: "Rahul Shekhawat Portfolio",
      url: SITE_URL,
      description: siteMetadata.description,
      inLanguage: "en-US",
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/insights?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${SITE_URL}/#software-observyze`,
      name: "Observyze",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Any",
      author: { "@id": PERSON_ID },
      creator: { "@id": PERSON_ID },
      image: ogImageUrl({ title: "Observyze", eyebrow: "AI Observability" }),
      description:
        "Enterprise AI observability and governance platform with Zero-Trust GDPR architecture, local in-memory PII scrubbing with direct proxy bypass, and a 4-layer hybrid hallucination evaluator processing 2M+ traces/month.",
      url: "https://observyze.com",
      sameAs: `${SITE_URL}/insights/observyze-llm-pipeline-audit`,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${SITE_URL}/#software-pulseguard`,
      name: "PulseGuard",
      programmingLanguage: "TypeScript",
      runtimePlatform: "Node.js on AWS",
      author: { "@id": PERSON_ID },
      creator: { "@id": PERSON_ID },
      image: ogImageUrl({ title: "PulseGuard", eyebrow: "Monitoring Engine" }),
      description:
        "Event-driven server, DNS, and SSL/TLS monitoring platform built on AWS ECS Fargate, BullMQ, Redis, and TimescaleDB with async UDP DNS resolution and Z-score anomaly filtering across 500+ endpoints.",
      url: `${SITE_URL}/insights/pulseguard-realtime-monitoring-anomalies`,
    },
    {
      "@type": "SoftwareSourceCode",
      "@id": `${SITE_URL}/#software-subtrackhub`,
      name: "SubTrackHub",
      programmingLanguage: "TypeScript",
      runtimePlatform: "Node.js on AWS",
      author: { "@id": PERSON_ID },
      creator: { "@id": PERSON_ID },
      image: ogImageUrl({ title: "SubTrackHub", eyebrow: "Cloud FinOps" }),
      description:
        "Multi-cloud FinOps billing aggregator for AWS, Azure, and GCP using Gemini models to surface idle resources and rollback-ready cleanup plans yielding an average 35% AWS spend reduction.",
      url: `${SITE_URL}/insights/subtrackhub-cloud-cost-optimization`,
    },
    {
      "@type": ["SoftwareApplication", "SoftwareSourceCode"],
      "@id": `${SITE_URL}/#software-env-secret-lock`,
      name: "env-secret-lock",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, macOS, Linux",
      programmingLanguage: "TypeScript",
      runtimePlatform: "Node.js",
      author: { "@id": PERSON_ID },
      creator: { "@id": PERSON_ID },
      image: ogImageUrl({ title: "env-secret-lock", eyebrow: "Open Source CLI" }),
      description:
        "Local-first developer environment secret manager CLI using PBKDF2 key derivation, AES-256-GCM authenticated encryption, in-memory process injection, and Git pre-commit leak protection.",
      url: "https://github.com/Hrshw/env-secret-lock",
      codeRepository: "https://github.com/Hrshw/env-secret-lock",
      downloadUrl: "https://www.npmjs.com/package/env-secret-lock",
      license: "https://opensource.org/licenses/MIT",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#services`,
      name: "Rahul Singh Shekhawat — AWS FinOps & AI Systems Consulting",
      url: `${SITE_URL}/contact`,
      image: `${SITE_URL}/og-image.png`,
      telephone: "+91-7082739587",
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Mumbai",
        addressRegion: "Maharashtra",
        addressCountry: "IN",
      },
      areaServed: "Worldwide",
      provider: { "@id": PERSON_ID },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Fixed-Scope Engineering Audits & Sprints",
        itemListElement: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "5-Day AWS Cost & FinOps Architecture Audit",
              url: `${SITE_URL}/contact?intent=aws-audit`,
              description:
                "Read-only AWS billing and infrastructure review with a rollback-safe cleanup plan targeting 20-35% idle cloud spend reduction.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "AI & RAG Pipeline Reliability Audit",
              url: `${SITE_URL}/contact?intent=ai-audit`,
              description:
                "Fixed-scope LLM pipeline hardening covering local in-memory PII redaction, trace observability, and token-cost guardrails.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Backend & Cloud Architecture Sprint",
              url: `${SITE_URL}/contact?intent=architecture-sprint`,
              description:
                "Senior AWS serverless, Node.js, Fastify, and distributed queue execution sprint.",
            },
          },
        ],
      },
    },
  ],
};

export default function StructuredData() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
