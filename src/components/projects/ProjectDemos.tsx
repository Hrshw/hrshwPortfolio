"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================================================
// 1. Observyze — Interactive Mini LLM Agent Trace Waterfall
// ============================================================================
const TRACE_SPANS = [
  {
    id: "orch",
    name: "agent.orchestrate",
    duration: "342ms",
    offsetPct: 0,
    widthPct: 100,
    color: "bg-cyan-500",
    detail: "Parent root trace · 2M+ monthly traces captured via 1-line auto-instrumentation.",
  },
  {
    id: "rag",
    name: "rag.atlas_vector",
    duration: "48ms",
    offsetPct: 6,
    widthPct: 24,
    color: "bg-sky-400",
    detail: "Top-k embedding retrieval on MongoDB Atlas Vector Search with metadata filter.",
  },
  {
    id: "pii",
    name: "pii.scrub_memory",
    duration: "0.4ms",
    offsetPct: 30,
    widthPct: 12,
    color: "bg-emerald-400",
    detail: "Local in-memory redaction of configured PII fields (emails, API keys, SSNs, Luhn-checked cards) + optional direct provider bypass.",
  },
  {
    id: "eval",
    name: "eval.hallucination",
    duration: "118ms",
    offsetPct: 44,
    widthPct: 50,
    color: "bg-violet-400",
    detail: "4-layer hybrid scorer · Verdict: ENTAILED (local NLI catches 85% at zero LLM cost).",
  },
];

export function ObservyzeTraceDemo() {
  const [selected, setSelected] = useState(TRACE_SPANS[2]);

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-zinc-50/90 dark:bg-[#07080D]/90 p-4 font-mono text-[11px]">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-black/[0.06] dark:border-white/[0.06]">
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span>trace_8f2a9c</span>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px]">
          ENTAILED · REDACTED
        </span>
      </div>

      <div className="space-y-1.5">
        {TRACE_SPANS.map((span) => {
          const active = span.id === selected.id;
          return (
            <button
              key={span.id}
              type="button"
              onClick={() => setSelected(span)}
              className={`w-full text-left grid grid-cols-12 items-center gap-2 px-2 py-1.5 rounded-lg transition-colors ${
                active
                  ? "bg-cyan-500/10 dark:bg-cyan-400/10 ring-1 ring-cyan-500/30"
                  : "hover:bg-black/[0.03] dark:hover:bg-white/[0.03]"
              }`}
            >
              <span className="col-span-5 truncate text-zinc-700 dark:text-zinc-300">
                {span.name}
              </span>
              <div className="col-span-5 h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.06] relative overflow-hidden">
                <motion.div
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    left: `${span.offsetPct}%`,
                    width: `${span.widthPct}%`,
                    transformOrigin: "left",
                  }}
                  className={`absolute top-0 bottom-0 rounded-full ${span.color}`}
                />
              </div>
              <span className="col-span-2 text-right text-zinc-500 tabular-nums">
                {span.duration}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2.5 border-t border-black/[0.06] dark:border-white/[0.06] text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed min-h-[34px]">
        <span className="text-cyan-600 dark:text-cyan-400 mr-1.5">›</span>
        {selected.detail}
      </div>
    </div>
  );
}

// ============================================================================
// 2. PulseGuard — Live Z-Score Anomaly Suppressor & Multi-Protocol Telemetry
// ============================================================================
const CHECK_MODES = {
  HTTP: { latency: "42ms", p99: "118ms", bars: [34, 38, 36, 42, 40, 37, 45, 39, 41, 36, 38, 42] },
  "DNS (UDP)": { latency: "11ms", p99: "24ms", bars: [14, 12, 16, 13, 15, 11, 13, 14, 12, 15, 11, 13] },
  "TLS / SNI": { latency: "28ms", p99: "61ms", bars: [28, 30, 26, 29, 32, 27, 29, 28, 31, 27, 26, 28] },
};

type CheckMode = keyof typeof CHECK_MODES;

export function PulseGuardWaveformDemo() {
  const [mode, setMode] = useState<CheckMode>("DNS (UDP)");
  const [spikeActive, setSpikeActive] = useState(false);

  const data = CHECK_MODES[mode];
  const bars = spikeActive
    ? data.bars.map((v, i) => (i === 7 ? 94 : i === 8 ? 68 : v))
    : data.bars;

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-zinc-50/90 dark:bg-[#07080D]/90 p-4 font-mono text-[11px]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex gap-1">
          {(Object.keys(CHECK_MODES) as CheckMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`px-2 py-0.5 rounded-md text-[10px] transition-colors ${
                mode === m
                  ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30"
                  : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setSpikeActive((v) => !v)}
          className={`px-2 py-0.5 rounded-md text-[10px] border transition-colors ${
            spikeActive
              ? "bg-amber-500/15 text-amber-600 dark:text-amber-300 border-amber-500/40"
              : "border-black/10 dark:border-white/10 text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
          }`}
        >
          {spikeActive ? "Z-Score Filtered" : "Test Jitter"}
        </button>
      </div>

      {/* Latency bar waveform */}
      <div className="h-16 flex items-end gap-1.5 px-1">
        {bars.map((h, i) => {
          const isOutlier = spikeActive && (i === 7 || i === 8);
          return (
            <motion.div
              key={`${mode}-${i}`}
              animate={{ height: `${Math.max(14, Math.min(100, h))}%` }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              className={`flex-1 rounded-t-sm ${
                isOutlier
                  ? "bg-amber-400/90"
                  : "bg-gradient-to-t from-cyan-500/40 to-emerald-400/85"
              }`}
            />
          );
        })}
      </div>

      <div className="mt-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex items-center justify-between text-[10px] text-zinc-500">
        <span>
          avg <strong className="text-zinc-800 dark:text-zinc-200">{data.latency}</strong> · p99{" "}
          <strong className="text-zinc-800 dark:text-zinc-200">{data.p99}</strong>
        </span>
        <span className={spikeActive ? "text-amber-500" : "text-emerald-500"}>
          {spikeActive ? "1 transient suppressed (0 false alerts)" : "500+ endpoints · 99.9%"}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 3. SubTrackHub — Interactive Before/After AWS FinOps Savings Visualizer
// ============================================================================
const FINOPS_ROWS = [
  { label: "Idle EC2 & Dev Clusters", before: 84, after: 48 },
  { label: "Unattached EBS + Snapshots", before: 62, after: 28 },
  { label: "Oversized RDS Compute", before: 74, after: 54 },
];

export function SubTrackHubFinOpsDemo() {
  const [optimized, setOptimized] = useState(true);

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-zinc-50/90 dark:bg-[#07080D]/90 p-4 font-mono text-[11px]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-zinc-500">AWS FinOps Audit</span>
        <div className="inline-flex rounded-full p-0.5 bg-black/[0.06] dark:bg-white/[0.06]">
          <button
            type="button"
            onClick={() => setOptimized(false)}
            className={`px-2.5 py-0.5 rounded-full text-[10px] transition-colors ${
              !optimized
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-semibold"
                : "text-zinc-500"
            }`}
          >
            Baseline
          </button>
          <button
            type="button"
            onClick={() => setOptimized(true)}
            className={`px-2.5 py-0.5 rounded-full text-[10px] transition-colors ${
              optimized
                ? "bg-emerald-500 text-zinc-950 font-semibold"
                : "text-zinc-500"
            }`}
          >
            Optimized (-35%)
          </button>
        </div>
      </div>

      <div className="space-y-2.5">
        {FINOPS_ROWS.map((row) => {
          const pct = optimized ? row.after : row.before;
          return (
            <div key={row.label}>
              <div className="flex justify-between text-[10px] text-zinc-500 mb-1">
                <span>{row.label}</span>
                <span className={optimized ? "text-emerald-600 dark:text-emerald-400" : "text-zinc-600 dark:text-zinc-400"}>
                  {pct}% load
                </span>
              </div>
              <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.06] overflow-hidden">
                <motion.div
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className={`h-full rounded-full ${
                    optimized
                      ? "bg-gradient-to-r from-emerald-500 to-cyan-400"
                      : "bg-gradient-to-r from-violet-500/80 to-rose-400/80"
                  }`}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 pt-2 border-t border-black/[0.06] dark:border-white/[0.06] flex justify-between text-[10px]">
        <span className="text-zinc-500">Efficiency Index</span>
        <span className={optimized ? "text-emerald-500 font-semibold" : "text-amber-500 font-semibold"}>
          {optimized ? "94 / 100 · Rollback Ready" : "61 / 100 · Waste Detected"}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// 4. env-secret-lock — Interactive AES-256-GCM CLI Sandbox
// ============================================================================
type CliAction = "plain" | "encrypt" | "hook";

export function EnvSecretLockCliDemo() {
  const [state, setState] = useState<CliAction>("encrypt");

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-[#07080D] text-zinc-200 p-4 font-mono text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
          <span className="w-2 h-2 rounded-full bg-amber-400" />
          <span>env-secret-lock CLI</span>
        </div>
        <div className="flex gap-1">
          {(
            [
              { id: "plain", label: "Raw .env" },
              { id: "encrypt", label: "AES-256-GCM" },
              { id: "hook", label: "Git Hook" },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setState(btn.id)}
              className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                state === btn.id
                  ? "bg-amber-400/20 text-amber-300 border border-amber-400/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={state}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="space-y-1 leading-relaxed min-h-[76px]"
        >
          {state === "plain" && (
            <>
              <div className="text-zinc-500"># .env (unprotected plaintext)</div>
              <div className="text-rose-400">AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPx</div>
              <div className="text-rose-400">STRIPE_LIVE_KEY=sk_live_51N9x8Q2...</div>
              <div className="text-amber-300 text-[10px] pt-1">⚠ High risk of accidental git push</div>
            </>
          )}
          {state === "encrypt" && (
            <>
              <div className="text-cyan-400">$ npx env-secret-lock encrypt .env</div>
              <div className="text-zinc-400">cipher: aes-256-gcm · kdf: pbkdf2-sha512</div>
              <div className="text-emerald-400 truncate">
                vault: iv:9f4c1a.. tag:7b2e.. payload:e8a10d4f92c3b71...
              </div>
              <div className="text-emerald-300 text-[10px] pt-0.5">
                ✓ Locked. Runtime injection runs in-memory only.
              </div>
            </>
          )}
          {state === "hook" && (
            <>
              <div className="text-cyan-400">$ git commit -m &quot;update config&quot;</div>
              <div className="text-rose-400">[env-secret-lock] BLOCKED: plaintext .env staged!</div>
              <div className="text-zinc-400">Run &apos;env-secret-lock encrypt&apos; before committing.</div>
              <div className="text-emerald-400 text-[10px] pt-0.5">✓ Zero credential leaks prevented pre-commit</div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

// ============================================================================
// 5. Nowverse — Interactive Config-Driven Pipeline & Provider Failover Inspector
// ============================================================================
export function NowversePipelineDemo() {
  const [mode, setMode] = useState<"live" | "failover" | "gate">("live");

  return (
    <div className="rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-zinc-950 text-zinc-200 p-4 font-mono text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-2 border-b border-white/[0.08]">
        <div className="flex items-center gap-2 text-zinc-300">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          <span>nowverse · 8-stage run</span>
        </div>
        <div className="flex gap-1">
          {(
            [
              { id: "live", label: "Normal Run" },
              { id: "failover", label: "429 Failover" },
              { id: "gate", label: "Hallucination Block" },
            ] as const
          ).map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setMode(btn.id)}
              className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                mode === btn.id
                  ? "bg-cyan-400/20 text-cyan-300 border border-cyan-400/40"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className="space-y-1.5 leading-relaxed min-h-[104px]"
        >
          {mode === "live" && (
            <>
              <div className="text-zinc-400">
                1–4. <span className="text-cyan-300">configs/blockchain-crypto.yaml</span> → ajv valid → CoinGecko + RSS normalized → metrics computed in TS
              </div>
              <div className="text-zinc-400">
                5. <span className="text-emerald-300">gemini (gemini-2.5-flash-lite)</span> · attempt 1 · HTTP 200 · evidence fenced
              </div>
              <div className="text-emerald-400">
                6–8. 15/15 gates PASS (output-schema, source-backed-claims, evidence-grounding) → published + audit.ndjson appended
              </div>
            </>
          )}
          {mode === "failover" && (
            <>
              <div className="text-amber-300">
                gemini (key 1) · attempt 1 · HTTP 429 rate_limited → circuit recorded
              </div>
              <div className="text-amber-300">
                gemini-2 (key 2) · attempt 1 · HTTP 429 → router advances chain
              </div>
              <div className="text-emerald-400">
                openrouter (nvidia/nemotron-3.5-lightning:free) · attempt 1 · HTTP 200 (969ms) · 15/15 gates PASS
              </div>
            </>
          )}
          {mode === "gate" && (
            <>
              <div className="text-zinc-400">
                provider returned insight citing invented record ID <span className="text-rose-300">&quot;coin_999&quot;</span>
              </div>
              <div className="text-rose-400">
                GATE FAIL [source-backed-claims]: dangling citation not present in evidence envelope
              </div>
              <div className="text-amber-300">
                publish withheld → saved as draft · last accepted snapshot remains live on /api/nowverse/overview
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
