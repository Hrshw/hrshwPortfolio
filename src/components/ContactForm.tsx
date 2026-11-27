"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { track } from "@vercel/analytics";

const NAME_MAX = 60;
const MESSAGE_MAX = 1000;

const inputClass =
  "w-full px-4 py-3 bg-black/[0.03] dark:bg-white/[0.04] border border-black/10 dark:border-white/10 rounded-xl text-sm text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 focus:outline-none focus:border-cyan-500/70 dark:focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/15 transition-all duration-200";

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={htmlFor}
        className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 tracking-[0.16em] uppercase"
      >
        {label}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="text-xs text-rose-500 dark:text-rose-400 font-mono"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const startedAtRef = useRef<number>(0);

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim() || name.trim().length < 2) e.name = "Please enter your name (min 2 characters).";
    if (!EMAIL_RE.test(email.trim())) e.email = "Please enter a valid email address.";
    if (!message.trim() || message.trim().length < 10)
      e.message = "Message must be at least 10 characters.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    setStatus("loading");
    setServerError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          message: message.trim(),
          website,
          formStartedAt: startedAtRef.current,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setServerError(
          data.fields
            ? (Object.values(data.fields)[0] as string)
            : (data.error ?? "Something went wrong. Please try again.")
        );
        setStatus("error");
        return;
      }

      setStatus("success");
      track("contact_submitted");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setServerError("Network error. Please check your connection.");
      setStatus("error");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {/* Honeypot */}
      <div className="absolute -left-[9999px] top-auto" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Your Name *" htmlFor="contact-name" error={errors.name}>
          <input
            id="contact-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((p) => ({ ...p, name: "" }));
            }}
            placeholder="Alex Chen"
            maxLength={NAME_MAX}
            className={inputClass}
            autoComplete="name"
          />
        </Field>

        <Field label="Email Address *" htmlFor="contact-email" error={errors.email}>
          <input
            id="contact-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((p) => ({ ...p, email: "" }));
            }}
            placeholder="alex@company.com"
            maxLength={200}
            className={inputClass}
            autoComplete="email"
          />
        </Field>
      </div>

      <Field
        label={`Message * (${message.length}/${MESSAGE_MAX})`}
        htmlFor="contact-message"
        error={errors.message}
      >
        <textarea
          id="contact-message"
          value={message}
          onChange={(e) => {
            setMessage(e.target.value);
            setErrors((p) => ({ ...p, message: "" }));
          }}
          placeholder="Tell me about the system, architecture question, or note you'd like to share..."
          maxLength={MESSAGE_MAX}
          rows={5}
          className={`${inputClass} resize-none`}
        />
      </Field>

      <AnimatePresence>
        {serverError && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="px-4 py-3 bg-rose-500/10 border border-rose-500/25 rounded-xl text-xs text-rose-600 dark:text-rose-400 font-mono"
          >
            {serverError}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {status === "success" && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="px-4 py-3 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-xs text-emerald-700 dark:text-emerald-400 font-mono"
          >
            ✓ Message delivered. I&apos;ll reply soon.
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="submit"
        disabled={status === "loading"}
        whileHover={status !== "loading" ? { scale: 1.015 } : {}}
        whileTap={status !== "loading" ? { scale: 0.985 } : {}}
        className="px-7 py-3.5 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-sm font-semibold tracking-tight rounded-full hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2.5 w-full sm:w-auto sm:self-start"
      >
        {status === "loading" ? (
          <>
            <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 dark:border-black/30 border-t-white dark:border-t-black rounded-full animate-spin" />
            <span>Sending…</span>
          </>
        ) : (
          <>
            <span>Send Message</span>
            <span aria-hidden="true">→</span>
          </>
        )}
      </motion.button>
    </form>
  );
}
