"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { track } from "@vercel/analytics";
import Magnetic from "@/components/ui/MagneticButton";
import { getWhatsAppUrl } from "@/lib/booking";

export function WhatsAppIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.49 0 .14 5.34.14 11.92c0 2.1.55 4.15 1.59 5.96L0 24l6.29-1.65a11.88 11.88 0 0 0 5.77 1.47h.01c6.57 0 11.92-5.35 11.92-11.92 0-3.19-1.24-6.18-3.47-8.42Zm-8.46 18.33h-.01a9.89 9.89 0 0 1-5.05-1.38l-.36-.22-3.73.98 1-3.64-.24-.37a9.87 9.87 0 0 1-1.52-5.26c0-5.46 4.44-9.9 9.91-9.9 2.65 0 5.14 1.03 7.01 2.9a9.84 9.84 0 0 1 2.9 7c0 5.47-4.45 9.89-9.91 9.89Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z" />
    </svg>
  );
}

/**
 * Sleek floating obsidian/glass WhatsApp quick-connect button.
 * Hidden on internal /admin and /hire pages; expands cleanly on desktop hover.
 */
export default function WhatsAppFloat() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin") || pathname?.startsWith("/hire")) {
    return null;
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      <Magnetic strength={0.28}>
        <a
          href={getWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp with Rahul Singh Shekhawat"
          title="Chat on WhatsApp"
          onClick={() => track("cta_click", { cta: "whatsapp", location: "floating" })}
          className="group inline-flex items-center gap-2.5 h-11 px-3.5 sm:px-4 rounded-full border border-emerald-500/35 bg-white/90 dark:bg-[#090C12]/90 backdrop-blur-xl text-zinc-900 dark:text-white shadow-[0_12px_32px_-10px_rgba(16,185,129,0.4)] hover:border-emerald-400/75 hover:bg-emerald-500 hover:text-zinc-950 dark:hover:bg-emerald-400 dark:hover:text-zinc-950 transition-all duration-300"
        >
          <span className="relative flex items-center justify-center">
            <WhatsAppIcon className="w-[18px] h-[18px] text-emerald-600 dark:text-emerald-400 group-hover:text-zinc-950 transition-colors" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2 group-hover:hidden">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
          </span>
          <span className="hidden sm:inline font-mono text-[11px] font-semibold tracking-wide">
            WhatsApp
          </span>
        </a>
      </Magnetic>
    </div>
  );
}
