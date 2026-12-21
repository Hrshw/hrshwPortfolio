"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import LinkedInBadge from "@/components/LinkedInBadge";
import Magnetic from "@/components/ui/MagneticButton";
import KineticWordmark from "@/components/ui/KineticWordmark";
import { capabilities } from "@/lib/capabilities";
import { getWhatsAppUrl } from "@/lib/booking";
import { ensureGsapPlugins, gsap } from "@/lib/gsap-plugins";
import { useUniverseMotionPaused } from "@/lib/universe-motion";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Technical Focus", href: "/specialization" },
  { label: "System Design", href: "/system-design" },
  { label: "Engineering Insights", href: "/insights" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

const RESOURCE_LINKS = [
  { label: "WhatsApp", href: getWhatsAppUrl(), external: true },
  { label: "RSS feed", href: "/rss.xml" },
  { label: "Resume (PDF)", href: "/resume.pdf", external: true },
  { label: "llms.txt", href: "/llms.txt" },
  { label: "llms-full.txt", href: "/llms-full.txt" },
  { label: "GitHub", href: "https://github.com/Hrshw", external: true },
];

function FooterISTClock() {
  const [clock, setClock] = useState("--:-- IST");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: "Asia/Kolkata",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setClock(`${formatted} IST`);
      } catch {
        setClock("UTC+5:30");
      }
    };
    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, []);

  return <span className="tabular-nums">{clock}</span>;
}

export default function Footer() {
  const paused = useUniverseMotionPaused();

  const scrollToTop = () => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (paused || prefersReduced) {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    ensureGsapPlugins();
    gsap.to(window, {
      duration: 1.15,
      scrollTo: { y: 0, autoKill: true },
      ease: "quantumOut",
    });
  };

  return (
    <footer className="w-full border-t border-black/[0.07] dark:border-white/[0.08] bg-[var(--surface-canvas)] transition-colors duration-300 relative z-10 overflow-x-clip">
      {/* Subtle bottom horizon aura clipped cleanly inside footer bounds */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -bottom-32 left-1/2 -translate-x-1/2 w-[780px] h-[260px] rounded-full bg-gradient-to-r from-cyan-500/12 via-violet-500/10 to-emerald-500/12 blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 md:px-12 pt-14 pb-7">
        {/* Top Live Telemetry & Magnetic Orbital Return Strip */}
        <div className="mb-12 pb-6 border-b border-black/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              ALL SYSTEMS NOMINAL
            </span>
            <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
              ·
            </span>
            <span>AP-SOUTH-1 · MUMBAI</span>
            <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
              ·
            </span>
            <FooterISTClock />
          </div>

          <Magnetic strength={0.3}>
            <button
              type="button"
              onClick={scrollToTop}
              className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-slate-900/15 dark:border-white/15 bg-white/80 dark:bg-white/[0.04] hover:border-cyan-500/60 text-xs font-mono text-zinc-800 dark:text-zinc-200 hover:text-cyan-700 dark:hover:text-cyan-300 transition-all shadow-sm"
            >
              <span>Return to Orbit</span>
              <span
                className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-[10px] transition-transform duration-300 group-hover:-translate-y-0.5"
                aria-hidden="true"
              >
                ↑
              </span>
            </button>
          </Magnetic>
        </div>

        {/* 4-Column Sitemap Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-display text-xs font-bold">
                RS
              </span>
              <p className="font-display text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                Rahul Singh Shekhawat
              </p>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs leading-relaxed">
              Full-Stack &amp; Cloud Engineer — building AI-powered SaaS and event-driven AWS systems, and writing about how they work.
            </p>
            <Link
              href="/insights"
              className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4 w-fit"
            >
              Read engineering write-ups →
            </Link>
          </div>

          {/* Explore */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Explore
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {EXPLORE_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Focus areas */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Focus Areas
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {capabilities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/specialization/${c.slug}`}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Resources + LinkedIn */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Resources
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {RESOURCE_LINKS.map((l) =>
                l.external ? (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                  >
                    {l.label} ↗
                  </a>
                ) : (
                  <a
                    key={l.href}
                    href={l.href}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                  >
                    {l.label}
                  </a>
                )
              )}
            </nav>
            <div className="pt-2">
              <LinkedInBadge />
            </div>
          </div>
        </div>

        {/* Grand Finale Interactive Kinetic Multi-Color Prism Wordmark */}
        <KineticWordmark />

        {/* Copyright & Keyboard Shortcuts Row */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
          <span>© {new Date().getFullYear()} Rahul Singh Shekhawat</span>
          <span className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              ⌘K Command Palette
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("open-terminal-drawer"))}
              className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              ~ Interactive Shell
            </button>
          </span>
        </div>
      </div>
    </footer>
  );
}
