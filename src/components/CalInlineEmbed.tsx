"use client";

import React, { useEffect } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { useTheme } from "next-themes";
import { getCalLink, getCalUrl } from "@/lib/booking";

export default function CalInlineEmbed() {
  const { resolvedTheme } = useTheme();
  const calTheme = resolvedTheme === "light" ? "light" : "dark";
  const calLink = getCalLink();
  const calUrl = getCalUrl();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cal = await getCalApi({ namespace: "contact-inline" });
        if (!active) return;
        cal("ui", {
          theme: calTheme,
          hideEventTypeDetails: false,
          layout: "month_view",
        });
      } catch {
        // Ignore if blocked by strict privacy extensions; fallback link is visible above
      }
    })();
    return () => {
      active = false;
    };
  }, [calTheme]);

  return (
    <section
      aria-labelledby="cal-inline-heading"
      className="mt-10 rounded-3xl border border-black/[0.08] dark:border-white/[0.08] bg-white/80 dark:bg-zinc-900/40 backdrop-blur-2xl overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 px-7 py-5 border-b border-black/[0.07] dark:border-white/[0.08]">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-cyan-700 dark:text-cyan-400 mb-1">
            15-Min Scope Call · Live Availability
          </p>
          <h2
            id="cal-inline-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white"
          >
            Book directly on my calendar.
          </h2>
        </div>

        <a
          href={calUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-black/10 dark:border-white/10 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
        >
          <span>Open on Cal.com</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div className="p-3 sm:p-5 min-h-[580px]">
        <Cal
          namespace="contact-inline"
          calLink={calLink}
          style={{ width: "100%", height: "100%", overflow: "scroll" }}
          config={{ layout: "month_view", theme: calTheme }}
        />
      </div>
    </section>
  );
}
