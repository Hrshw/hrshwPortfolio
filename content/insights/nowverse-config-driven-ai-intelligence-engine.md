---
title: "Nowverse: A Config-Driven AI Intelligence Engine with 15 Validation Gates"
date: "2026-12-22"
summary: "How Nowverse turns live public feeds into evidence-grounded AI briefs across Crypto, Sports, and Movies & TV using YAML configs, deterministic TypeScript analysis, multi-provider free-tier fallback routing, and 15 validation gates — without a single niche branch in core engine code."
slug: "nowverse-config-driven-ai-intelligence-engine"
tags: ["AI", "LLM", "TypeScript", "Next.js", "Architecture", "Validation"]
project: "Nowverse"
---

Most LLM "intelligence" apps fail in production for two boring, architectural reasons. First, domain logic leaks directly into orchestration code — ticker symbols, league names, API URLs, and prompt quirks get tangled into `if/else` branches until adding a new vertical requires touching half the backend. Second, raw feed payloads are handed straight to a language model that invents numbers, cites nonexistent records, or crashes the live UI the moment a free-tier provider returns HTTP `429`.

**[Nowverse](https://nowverse.rahulshekhawat.dev)** is a live data and AI brief engine built to eliminate both failure modes by construction. Today it ships three live verticals — **Blockchain & Crypto**, **Sports**, and **Movies & TV** — plus **Nowverse Studio** for drafting short-form scripts in English, Hindi, and Hinglish. The entire source code, schemas, fixtures, and 98-test hermetic verification suite live at **[`Hrshw/nowverse`](https://github.com/Hrshw/nowverse)**.

---

## Architecture: One Generic 8-Stage Pipeline

Every vertical in Nowverse is defined by exactly two files outside the engine:

- `configs/<niche>.yaml` — data sources, egress host allowlists, JSONPath mappings, deterministic analysis rules, AI provider chain, validation gates, and output targets.
- `prompts/<niche>.md` — versioned role, grounding rules, and a Markdown `## Output contract` that the engine parses and enforces against `schemas/structured-result-v1.json`.

Every run executes the same eight sequential stages and writes a complete stage-by-stage trace to `data/runs.json` and `data/audit.ndjson`:

```text
configs/<niche>.yaml + prompts/<niche>.md
                 │
                 ▼
  [1. config]    Ajv schema validation + ${ENV:-default} interpolation
                 │
                 ▼
  [2. prompt]    Parse ## Output contract + content hash
                 │
                 ▼
  [3. sources]   rest-api | rss-atom | file · SSRF allowlist · fixture fallback
                 │
                 ▼
  [4. analysis]  14 pure TypeScript primitives (compute metrics before LLM)
                 │
                 ▼
  [5. ai]        Fence untrusted text → Multi-provider router + circuit breakers
                 │
                 ▼
  [6. validation] 15 automated gates (schema, citations, grounding, freshness)
                 │
                 ▼
  [7. output]    Draft vs Publish isolation → PostgreSQL / JSON / NDJSON / API
                 │
                 ▼
  [8. audit]     Append-only audit.ndjson + snapshot freshness metadata
```

Nothing inside `src/engine/core/**` knows about CoinGecko, ESPN, TMDB, tickers, or teams. It only knows about generic operations: fetch, normalize, deduplicate, compute, route, validate, write, and audit.

---

## Proof by Test, Not Convention

Saying "the core is generic" in a README is easy; keeping it true six months later is hard. Nowverse enforces this boundary in its automated test suite:

1. **`tests/expansion.test.ts`** provisions a brand-new niche (`city-weather`) inside an isolated sandbox using only a YAML config and a Markdown prompt written inside the test, executes the full 8-stage pipeline end to end, and compares the entire file tree of `src/engine/core/` before and after via `hashDirectory()` to assert that **zero bytes** of core engine code changed.
2. **`tests/pipeline.niches.test.ts`** scans `src/engine/core/` for every shipped niche identifier and source host and fails CI if any vertical-specific string leaks into the engine.

The full `npm run verify` command runs strict TypeScript checking (`tsc --noEmit`) plus 98 hermetic Vitest tests across 10 files (with optional `RUN_LIVE=1` and `NOWVERSE_TEST_DB` suites for live network and PostgreSQL verification).

---

## Deterministic Analysis Before Model Synthesis

LLMs are poor calculators and worse at maintaining exact cross-record counts. In Nowverse, **every number shown on the public surface is computed in deterministic TypeScript before any model is called**:

- **Connector & SSRF isolation**: Every input declares an explicit `allowedHosts` egress allowlist checked alongside private-IP blocking (`ipaddr.js`). If one upstream source times out or fails, its records are marked `degraded` (or fall back to captured fixtures in offline mode) instead of crashing sibling feeds.
- **14 generic analysis primitives**: `deduplicate`, `filter`, `sort`, `rank`, `limit`, `group-top`, `compute` (`change-percent`, `ratio`, `difference`, `sum`, `average`, `product`, `normalize`, `zscore`, `percentile`, `magnitude`, `scale`), `score`, `trend`, `moving-average`, `threshold`, `change-detect`, `aggregate`, and `metrics` (`count`, `distinct`, `sum`, `avg`, `median`, `min`, `max`, `p90`, `stddev`, threshold bands, and share percentages).

Those computed metrics become the authoritative digest handed to the AI stage. On the public UI (`/`, `/blockchain`, `/sports`, `/movies`), market cap, breadth, dominance, and largest movers are read directly from `snapshot.metrics` and verified provider fields — never re-derived loosely from LLM prose.

---

## Prompt Injection Fencing & 15 Validation Gates

Public RSS headlines and third-party API descriptions are untrusted input. Before building the prompt, `fenceUntrusted()` in `src/engine/core/ai/sanitize.ts` neutralizes triple backticks and wraps retrieved text inside explicit delimiters:

```text
<<<UNTRUSTED_EVIDENCE_START>>>
...sanitized records & deterministic metrics...
<<<UNTRUSTED_EVIDENCE_END>>>
```

When a model returns a candidate brief, the validation stage evaluates up to **15 independent gates**:

| Category | Gates Enforced |
| :--- | :--- |
| **Input & Provenance** | `provenance`, `required-fields`, `min-record-count`, `freshness`, `uniqueness` |
| **Contract & Shape** | `output-schema` (Ajv against `structured-result-v1.json`), `non-empty-output`, `insight-shape` |
| **Grounding & Anti-Hallucination** | `source-backed-claims`, `citation-coverage`, `evidence-grounding`, `numeric-range`, `confidence-threshold`, `banned-phrases`, `custom-expression` |

If any `fail`-severity gate rejects a run — for example, `source-backed-claims` catching a model that invented a record ID not present in the evidence block — **publication is withheld**. The failed output is recorded as a draft in the audit trail while the public site continues serving the last accepted snapshot uninterrupted.

---

## Multi-Provider Free-Tier AI Routing in Practice

Running live intelligence briefs on zero paid LLM budget exposes how volatile free tiers actually are. During live production testing:

- Free-tier OpenRouter models rotate out of the catalogue without warning (an earlier `apodex/apodex-1.1-mini:free` route returned 404, and several Gemma `:free` endpoints returned HTTP `429` under shared load).
- Large ~14,000-character evidence digests caused some free endpoints to time out or return empty completions after 30 seconds.

Nowverse handles this in `registry/ai-providers.yaml` and per-niche configs with an ordered failover chain, bounded retries, and independent per-provider circuit breakers (`circuitBreakerFailures: 3`):

1. **Primary (`gemini`, `gemini-2.5-flash-lite`)** across 3 isolated API keys (`GEMINI_API_KEY`, `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3`) — live-verified returning HTTP `200` in ~1.6 s.
2. **Secondary (`openrouter`, `nvidia/nemotron-3.5-lightning:free`)** across 3 isolated API keys (`OPENROUTER_API_KEY`, `OPENROUTER_API_KEY_2`, `OPENROUTER_API_KEY_3`) — live-verified returning HTTP `200` in ~970 ms.
3. **Optional extended providers** (`xkiro`, `nvidia-nim`, `aiml-api`, `bynara`, `bytez`, local `ollama`), automatically skipped with zero latency penalty when their keys are unset.
4. **Terminal `mock` synthesizer (`deterministic-local-v1`)** — credential-free, deterministic synthesis built strictly from computed metrics so offline checkouts, CI tests, and complete upstream outages still exercise all 15 gates cleanly and record `provider: mock` transparently in the audit log.

Every provider attempt — skipped, failed with HTTP status and latency, circuit-opened, or succeeded — is stored on the run record and inspectable at `/runs/<runId>`.

---

## Public Surface, Nowverse Studio, & Operations

The live marketing and reader experience (`https://nowverse.rahulshekhawat.dev`) is separated from the admin engine console as its own read model:

- **Nowverse Studio (`/studio`)**: Turns current validated reports or user-supplied sourced notes into structured 30–45 second video scripts in **English**, **Hindi (Devanagari)**, or **Hinglish**, backed by Google OAuth (`next-auth` v4), PostgreSQL with Row-Level Security, and Polar webhook billing (`/api/polar/webhook`) for Pro competitor page change tracking (`robots-parser`, static HTTPS, IPv4 SSRF checks, 1 MiB response cap, and 850-line / 32k-char diff limits).
- **Serverless Scheduling & Health**: In-process timers are disabled on serverless runtimes (Vercel / AWS Lambda). Authenticated external cron endpoints (`/api/cron?task=feeds`, `/api/cron?task=monitors` with Bearer `CRON_SECRET`) drive scheduled refreshes, and `GET /api/health` returns HTTP `503` whenever any niche exceeds its freshness budget (`NOWVERSE_FRESHNESS_MINUTES`, default 180 min) so external uptime monitors catch stalled pipelines immediately.

---

## Trade-Offs & Honest Constraints

- **Deterministic `mock` is not LLM reasoning**: When every upstream provider is down or rate-limited, `mock` preserves structural availability without inventing figures, but it produces templated metric summaries rather than novel prose synthesis. That is why every output records its winning provider explicitly.
- **Free-tier catalogue drift**: Free model slugs on aggregator routers still require periodic registry verification (`registry/ai-providers.yaml`); keeping provider metadata declarative in YAML means swapping a retired model is a config edit, not a code release.
- **Upstream feed fragility**: Public endpoints such as ESPN reject bot-style `User-Agent` headers containing `localhost`. Nowverse uses a neutral default `User-Agent` with per-source header overrides and preserves the last accepted snapshot whenever a live source degrades.
- **Ephemeral serverless filesystems**: Local `data/` artifacts work smoothly for single-node self-hosting and offline tests, while serverless deployments rely on PostgreSQL for durable published snapshots, Studio drafts, and subscription state.

---

## Explore Live & Source

- **Live platform**: [nowverse.rahulshekhawat.dev](https://nowverse.rahulshekhawat.dev)
- **Source repository**: [github.com/Hrshw/nowverse](https://github.com/Hrshw/nowverse)
- **Interactive topology**: [System Design Studio](/system-design)
- **Need a similar config-driven AI or data validation pipeline?** [Start a conversation](/contact)
