"use client";

import React, { useState } from "react";
import { track } from "@vercel/analytics";
import ContactForm from "@/components/ContactForm";
import CalBookingTrigger from "@/components/CalBookingTrigger";
import { BlueprintCrosshairs } from "@/components/ui/BlueprintGrid";
import SectionHeader from "@/components/ui/SectionHeader";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { WhatsAppIcon } from "@/components/ui/WhatsAppFloat";
import { getWhatsAppUrl } from "@/lib/booking";

const EMAIL = "rahulsinghpilani7@gmail.com";

export default function ContactSection() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.dispatchEvent(
        new CustomEvent("portfolio-toast", { detail: `Copied ${EMAIL} to clipboard` })
      );
      setTimeout(() => setCopied(false), 2200);
    } catch {
      /* fallback via mailto */
    }
  };

  return (
    <section id="section-contact" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <div>
        <SectionHeader
          index="10"
          eyebrow="Direct Channel"
          title="Let's compare notes."
          description="Available for fixed-scope 5-day AWS FinOps audits, AI/RAG pipeline hardening, and backend architecture sprints — or reach out to compare notes on engineering."
          action={
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => track("cta_click", { cta: "whatsapp", location: "contact_header" })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-emerald-500/45 bg-emerald-500/12 text-xs font-mono font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp Direct</span>
              </a>
              <CalBookingTrigger
                label="Book 15-Min Scope Call"
                intent="aws-audit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-cyan-500/40 bg-cyan-500/10 text-xs font-mono font-medium text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
              />
            </div>
          }
        />

        <ScrollReveal3D variant="depth-zoom">
        <div className="relative rounded-[2rem] border border-black/[0.08] dark:border-white/[0.08] bg-white/80 dark:bg-[#090A0F]/85 backdrop-blur-2xl surface-specular overflow-hidden">
          <BlueprintCrosshairs />
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Info Desk (5 cols) */}
            <div className="lg:col-span-5 p-7 sm:p-10 border-b lg:border-b-0 lg:border-r border-black/[0.07] dark:border-white/[0.08] flex flex-col justify-between gap-8 bg-black/[0.015] dark:bg-white/[0.015]">
              <div className="space-y-6">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400 mb-2">
                    Primary Email
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${EMAIL}`}
                      className="font-mono text-sm font-medium text-zinc-950 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors break-all"
                    >
                      {EMAIL}
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="px-2.5 py-1 rounded-full border border-black/10 dark:border-white/15 bg-white/70 dark:bg-white/[0.05] hover:border-cyan-500/50 text-[11px] font-mono text-cyan-700 dark:text-cyan-300 transition-colors"
                    >
                      {copied ? "Copied ✓" : "Copy"}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-black/[0.06] dark:border-white/[0.06] text-xs font-mono">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1">
                      Location
                    </span>
                    <span className="text-zinc-800 dark:text-zinc-200">Mumbai, India</span>
                  </div>
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1">
                      Phone / WhatsApp
                    </span>
                    <a
                      href={getWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track("cta_click", { cta: "whatsapp", location: "contact_phone" })}
                      className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 hover:underline underline-offset-4"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>+91 7082739587</span>
                    </a>
                  </div>
                </div>

                <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                  <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-600 dark:text-zinc-400 mb-3">
                    Elsewhere
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "WhatsApp ↗", href: getWhatsAppUrl() },
                      { label: "GitHub ↗", href: "https://github.com/Hrshw" },
                      {
                        label: "LinkedIn ↗",
                        href: "https://www.linkedin.com/in/rahul-singh-shekhawat-hrshw/",
                      },
                      { label: "Instagram ↗", href: "https://www.instagram.com/hr.shw/" },
                    ].map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 rounded-full border border-black/[0.09] dark:border-white/[0.1] text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                    <a
                      href="/resume.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-mono font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
                    >
                      Resume.pdf ↗
                    </a>
                  </div>
                </div>
              </div>

              <p className="text-[11px] font-mono text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Protected with server-side validation, honeypot trap, and per-IP rate limiting. Your email is only used to reply.
              </p>
            </div>

            {/* Right Form Desk (7 cols) */}
            <div className="lg:col-span-7 p-7 sm:p-10">
              <ContactForm />
            </div>
          </div>
        </div>
        </ScrollReveal3D>
      </div>
    </section>
  );
}
