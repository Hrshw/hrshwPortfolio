"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

interface LogEntry {
  kind: "input" | "output" | "accent" | "error";
  text: string;
}

interface TerminalDrawerProps {
  open: boolean;
  onClose: () => void;
}

const KNOWN_COMMANDS = [
  "help",
  "whoami",
  "projects",
  "inspect observyze",
  "inspect pulseguard",
  "inspect subtrackhub",
  "inspect env-secret-lock",
  "stack",
  "experience",
  "insights",
  "contact",
  "theme",
  "open /insights",
  "open /system-design",
  "open /specialization",
  "clear",
  "exit",
];

const INITIAL_LOGS: LogEntry[] = [
  { kind: "accent", text: "observatory-sh v2.4 · Rahul Singh Shekhawat (ap-south-1)" },
  { kind: "output", text: "Type 'help' for commands, Tab to autocomplete, or 'exit' / Esc to close." },
];

export default function TerminalDrawer({ open, onClose }: TerminalDrawerProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [input, setInput] = useState("");
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histCursor, setHistCursor] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistCursor(-1);

    const [cmd, ...rest] = trimmed.toLowerCase().split(/\s+/);
    const arg = rest.join(" ");
    const next: LogEntry[] = [...logs, { kind: "input", text: `rahul@observatory:~$ ${trimmed}` }];

    switch (cmd) {
      case "help":
      case "?":
        setLogs([
          ...next,
          { kind: "accent", text: "COMMANDS:" },
          { kind: "output", text: "  whoami               Profile & location telemetry" },
          { kind: "output", text: "  projects             List production systems shipped" },
          { kind: "output", text: "  inspect <system>     Deep dive (observyze | pulseguard | subtrackhub | env-secret-lock)" },
          { kind: "output", text: "  stack                Core cloud, backend & AI technologies" },
          { kind: "output", text: "  experience           Career history summary" },
          { kind: "output", text: "  open <route>         Navigate (/insights | /system-design | /specialization | /contact)" },
          { kind: "output", text: "  theme                Toggle dark / light mode" },
          { kind: "output", text: "  contact              Direct email & GitHub links" },
          { kind: "output", text: "  clear | exit         Clear logs or close drawer" },
        ]);
        break;
      case "whoami":
        setLogs([
          ...next,
          { kind: "accent", text: "Rahul Singh Shekhawat — Full-Stack & Cloud Engineer" },
          { kind: "output", text: "Region: Mumbai, India (ap-south-1) · Deploying globally on AWS" },
          { kind: "output", text: "Focus:  Serverless AWS, High-Throughput Node.js, AI Observability & FinOps" },
          { kind: "output", text: "Stats:  4+ SaaS shipped · 10M+ traces processed · 35% avg AWS cost cut" },
        ]);
        break;
      case "projects":
      case "ls":
        setLogs([
          ...next,
          { kind: "accent", text: "[1] Observyze        — AI Observability & Zero-Trust PII Scrubbing (2M+ traces/mo)" },
          { kind: "output", text: "[2] PulseGuard       — Event-Driven Uptime & SSL Engine (500+ endpoints, 99.9%)" },
          { kind: "output", text: "[3] SubTrackHub      — Multi-Cloud FinOps & Gemini Cost Optimizer (-35% AWS spend)" },
          { kind: "output", text: "[4] env-secret-lock  — AES-256-GCM Local Secret CLI + Git Hook (5+ eng teams)" },
          { kind: "output", text: "Tip: run 'inspect observyze' or 'inspect pulseguard'" },
        ]);
        break;
      case "inspect":
        if (arg === "observyze") {
          setLogs([
            ...next,
            { kind: "accent", text: "OBSERVYZE // AI Observability & Agent Safety" },
            { kind: "output", text: "• Local in-memory PII scrubbing + direct proxy bypass (GDPR zero-trust)" },
            { kind: "output", text: "• Sub-millisecond SDK span instrumentation · 2M+ traces/month" },
            { kind: "output", text: "• 4-layer hybrid hallucination evaluator · 70% faster debugging cycles" },
            { kind: "output", text: "• URL: https://observyze.com | Write-up: /insights/observyze-llm-pipeline-audit" },
          ]);
        } else if (arg === "pulseguard") {
          setLogs([
            ...next,
            { kind: "accent", text: "PULSEGUARD // Event-Driven Monitoring Engine" },
            { kind: "output", text: "• AWS ECS Fargate + BullMQ Redis + TimescaleDB time-series storage" },
            { kind: "output", text: "• Overrode libuv DNS bottleneck with async UDP dns.resolve4" },
            { kind: "output", text: "• Moving Z-score anomaly suppression · 500+ endpoints · 99.9% success" },
          ]);
        } else if (arg === "subtrackhub") {
          setLogs([
            ...next,
            { kind: "accent", text: "SUBTRACKHUB // Multi-Cloud FinOps Analyzer" },
            { kind: "output", text: "• Aggregates AWS Cost Explorer, Azure ARM, and GCP billing telemetry" },
            { kind: "output", text: "• Gemini LLM recommendation synthesis with rollback safety checks" },
            { kind: "output", text: "• Average 35% cloud spend reduction across audited accounts" },
          ]);
        } else if (arg === "env-secret-lock" || arg === "env") {
          setLogs([
            ...next,
            { kind: "accent", text: "ENV-SECRET-LOCK // Client-Side Encrypted Local Secret CLI" },
            { kind: "output", text: "• PBKDF2 key derivation + AES-256-GCM authenticated encryption" },
            { kind: "output", text: "• In-memory process injection + automated Git pre-commit leak guard" },
            { kind: "output", text: "• Repo: https://github.com/Hrshw/env-secret-lock" },
          ]);
        } else {
          setLogs([
            ...next,
            { kind: "error", text: "Usage: inspect <observyze | pulseguard | subtrackhub | env-secret-lock>" },
          ]);
        }
        break;
      case "stack":
        setLogs([
          ...next,
          { kind: "output", text: "CLOUD:   AWS (Lambda, ECS Fargate, API Gateway, SQS, S3, CDK, DynamoDB, RDS)" },
          { kind: "output", text: "BACKEND: Node.js, Fastify, Express, TypeScript, Python, BullMQ, Redis" },
          { kind: "output", text: "DATA:    PostgreSQL (TimescaleDB), MongoDB Atlas Vector Search, Upstash Redis" },
          { kind: "output", text: "AI:      RAG Pipelines, LLM Trace Instrumentation, PII Scrubbing, Eval Engines" },
          { kind: "output", text: "WEB:     React, Next.js App Router, Tailwind CSS, Three.js / WebGL / GLSL" },
        ]);
        break;
      case "experience":
        setLogs([
          ...next,
          { kind: "accent", text: "2023–Present  Full-Stack Developer @ Envint Services LLP (+20% backend perf, RAG + AWS)" },
          { kind: "output", text: "2023          Software Engineer Intern @ Finquant Technologies (100+ bugs fixed, RN)" },
          { kind: "output", text: "2023          Full-Stack & Backend Intern @ PIEDS BITS Pilani (150+ S3 pre-signed URLs/day)" },
          { kind: "output", text: "2022–2024     Independent Engineering (10+ client production web applications)" },
        ]);
        break;
      case "contact":
        setLogs([
          ...next,
          { kind: "accent", text: "Email:    rahulsinghpilani7@gmail.com" },
          { kind: "output", text: "GitHub:   https://github.com/Hrshw" },
          { kind: "output", text: "LinkedIn: https://www.linkedin.com/in/rahul-singh-shekhawat-hrshw/" },
        ]);
        break;
      case "theme": {
        const target = resolvedTheme === "dark" ? "light" : "dark";
        setTheme(target);
        setLogs([...next, { kind: "accent", text: `Switched visual theme to ${target}.` }]);
        break;
      }
      case "insights":
        onClose();
        router.push("/insights");
        break;
      case "arch":
        onClose();
        router.push("/system-design");
        break;
      case "open":
        if (arg.startsWith("/")) {
          onClose();
          router.push(arg);
        } else {
          setLogs([...next, { kind: "error", text: "Specify a route starting with '/', e.g. open /insights" }]);
        }
        break;
      case "clear":
      case "cls":
        setLogs([]);
        break;
      case "exit":
      case "quit":
        onClose();
        break;
      default:
        setLogs([
          ...next,
          { kind: "error", text: `command not found: ${cmd}. Type 'help' for available commands.` },
        ]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (cmdHistory.length > 0) {
        const nextIdx = Math.min(histCursor + 1, cmdHistory.length - 1);
        setHistCursor(nextIdx);
        setInput(cmdHistory[nextIdx]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histCursor > 0) {
        const nextIdx = histCursor - 1;
        setHistCursor(nextIdx);
        setInput(cmdHistory[nextIdx]);
      } else {
        setHistCursor(-1);
        setInput("");
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const q = input.trim().toLowerCase();
      if (!q) return;
      const match = KNOWN_COMMANDS.find((c) => c.startsWith(q));
      if (match) setInput(match);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm flex items-end justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Interactive developer terminal"
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => {
              e.stopPropagation();
              inputRef.current?.focus();
            }}
            className="w-full max-w-3xl h-[52vh] min-h-[320px] rounded-2xl border border-white/15 bg-[#07080D]/95 text-zinc-200 shadow-2xl flex flex-col overflow-hidden font-mono text-xs sm:text-[13px]"
          >
            {/* Title bar */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close shell"
                    className="w-2.5 h-2.5 rounded-full bg-rose-500/80 hover:bg-rose-400"
                  />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/70" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/70" />
                </div>
                <span className="text-zinc-400 text-[11px]">rahul@observatory: ~ (zsh)</span>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-zinc-500">
                <span>TAB autocomplete</span>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-2 py-0.5 rounded border border-white/10 hover:text-white transition-colors"
                >
                  ESC
                </button>
              </div>
            </div>

            {/* Output */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5 leading-relaxed">
              {logs.map((entry, idx) => (
                <div
                  key={idx}
                  className={
                    entry.kind === "input"
                      ? "text-cyan-400"
                      : entry.kind === "accent"
                      ? "text-emerald-300 font-medium"
                      : entry.kind === "error"
                      ? "text-rose-400"
                      : "text-zinc-300"
                  }
                >
                  {entry.text}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            {/* Prompt */}
            <div className="px-4 py-3 border-t border-white/[0.08] bg-black/30 flex items-center gap-2">
              <span className="text-cyan-400 shrink-0">rahul@observatory:~$</span>
              <input
                ref={inputRef}
                id="terminal-command-input"
                name="terminal-command-input"
                aria-label="Interactive terminal command input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type 'help', 'projects', or 'inspect observyze'..."
                className="flex-1 bg-transparent text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
