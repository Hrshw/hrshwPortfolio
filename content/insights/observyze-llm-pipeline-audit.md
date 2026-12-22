---
title: "How to Redact PII Before Sending Prompts to OpenAI & Gemini in Node.js"
date: "2026-06-10"
updated: "2026-12-03"
summary: "How to scrub emails, API keys, SSNs, and card numbers in memory (<3ms overhead) before LLM calls leave your VPC — plus async reasoning-chain tracing in Node.js."
slug: "observyze-llm-pipeline-audit"
tags: ["Node.js", "LLM", "Security", "Observability", "AI Engineering", "AWS"]
project: "Observyze"
---

If you are building an AI agent, you know the feeling. The user submits a prompt, the loader spins, and the application returns a response that is completely unhinged. You check the logs. 

`HTTP 200 OK`. 

The OpenAI API call succeeded. The database insert succeeded. To a standard APM tool, your system is perfectly healthy. But to your user, the system just hallucinated. My LLM pipeline kept failing in production, and standard logs were absolutely useless for debugging it.

## The Problem: Non-Deterministic Pipelines

In traditional software, execution is deterministic. If `A = B`, then `C` happens. When an error occurs, a stack trace tells you exactly which line of code failed. 

With LLM-driven agents (especially multi-agent workflows using LangChain or custom orchestrators), execution is semantic. An agent might decide to loop three times, call a random search tool, hallucinate a parameter, and then return a "success" state. 

Traditional logging (like `console.log` or basic Datadog traces) cannot tell you *why* an LLM made a specific decision. I was flying blind. When an agent failed, I had to manually comb through messy JSON logs, trying to stitch together the reasoning chain of multiple async functions.

## The "Aha!" Moment

I realized that AI observability isn't just about latency or uptime; it's about **semantic correctness**. You need to trace the "Thought Process" of the agent. 

That's why I built **[Observyze](https://observyze.com)**—to visualize the exact trace of every agent call. 

Instead of treating the LLM as a black box, Observyze intercepts the input/output of every node in the reasoning chain, calculating latency, cost, and tracking the exact prompts passed at every step.

### The Technical Implementation

To make this work without slowing down the primary application, I designed Observyze to use asynchronous event ingestion. Here is a simplified look at how an LLM wrapper sends telemetry to the Observyze ingestion engine:

```typescript
import { ObservyzeClient } from '@observyze/sdk';

const nw = new ObservyzeClient({ apiKey: process.env.OBSERVYZE_API_KEY });

async function executeAgentTask(userPrompt: string) {
  // Start a new reasoning chain
  const trace = nw.startTrace({ name: "ResearchAgent" });
  
  try {
    trace.addEvent("retrieval_start", { query: userPrompt });
    const docs = await vectorDB.query(userPrompt);
    
    // Track the prompt, the model, and the token usage
    trace.addEvent("llm_call", { model: "gpt-4", docsCount: docs.length });
    const response = await llm.generate(docs, userPrompt);
    
    trace.end({ status: "success", output: response });
    return response;
    
  } catch (error) {
    trace.end({ status: "error", error: error.message });
    throw error;
  }
}
```

By wrapping the logic, Observyze collects these distributed traces. 

## The Dashboard: Opening the Black Box

Once the data hits the backend (AWS Lambda + MongoDB), the Observyze dashboard reconstructs the timeline. 

**Before Observyze:** I would spend 45 minutes grepping CloudWatch logs to figure out why an agent gave a bad answer, only to realize the prompt it generated internally was malformed.

**After Observyze:** I open the dashboard and see a visual waterfall of the reasoning chain. I can see exactly which retrieval node returned bad data, causing the subsequent LLM call to hallucinate. 

This reduced my debugging time by over **70%**.

## The Compliance Bottleneck & Zero-Trust Telemetry

While the visual tracing solved my debugging loops, deploying it in enterprise environments immediately raised Infosec flags. Standard observability platforms require you to rewrite your API base URL to route your LLM calls through their third-party proxy gateway. If a user inputs proprietary IP, patient records (PII), or API keys, that data is instantly leaked outside your Virtual Private Cloud (VPC).

To support privacy-sensitive workflows and compliance-oriented controls (such as GDPR and HIPAA redaction requirements—alongside an organization's own formal audits and BAAs), I architected **Compliance Mode**—a dual-layer security wrapper for the ingestion pipeline:

1. **Direct Routing Bypass (`enableProxyRedirect: false`):** The client SDK communicates directly with the model providers (OpenAI, Anthropic). Telemetry packets bypass the Observyze proxy server completely.
2. **Local SDK-side PII Scrubbing (`enablePiiRedaction: true`):** The SDK acts as in-memory middleware, scrubbing credit cards, SSNs, API keys, and emails on the client VPC before shipping the sanitized metadata logs.
3. **Server-side Gatekeeping:** The Fastify gateway runs a secondary high-performance regex parsing stream, immediately redacting any PII before it gets committed to the MongoDB store.

Here is a simplified version of the deterministic in-memory scrubber you can run right before sending a prompt or telemetry span to OpenAI, Gemini, or Anthropic:

```typescript
function passesLuhn(digits: string): boolean {
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = Number(digits[i]);
    if (shouldDouble) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    shouldDouble = !shouldDouble;
  }
  return digits.length >= 13 && digits.length <= 19 && sum % 10 === 0;
}

const PII_PATTERNS = {
  apiKey: /\b(sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|Bearer\s+[A-Za-z0-9._-]{20,})\b/g,
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
  ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
  cardCandidate: /\b(?:\d[ -]*?){13,19}\b/g,
};

export function scrubPromptPii(input: string): string {
  return input
    .replace(PII_PATTERNS.apiKey, "[REDACTED_API_KEY]")
    .replace(PII_PATTERNS.email, "[REDACTED_EMAIL]")
    .replace(PII_PATTERNS.ssn, "[REDACTED_SSN]")
    .replace(PII_PATTERNS.cardCandidate, (match) => {
      const digits = match.replace(/\D/g, "");
      return passesLuhn(digits) ? "[REDACTED_CARD]" : match;
    });
}
```

This local in-memory redaction pass runs with low overhead, reducing configured sensitive-field exposure before telemetry leaves the host.

## The Engineering Value

Building AI systems requires a shift in how we monitor software. You are no longer just debugging code; you are debugging *logic and reasoning*. 

I built Observyze to solve this exact bottleneck for myself, and it has fundamentally changed how confidently I can deploy multi-agent systems to production.

Want to trace your OpenAI, Anthropic, or Gemini pipeline with local PII redaction built in? Install the SDK or try the hosted dashboard:

```bash
npm install @observyze/sdk
```

Explore live tracing at **[observyze.com](https://observyze.com)** or review the **[zero-trust ingestion blueprint](/system-design)**.
