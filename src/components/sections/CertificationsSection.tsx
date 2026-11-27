"use client";

import React from "react";
import { motion } from "framer-motion";

const CREDENTIALS = [
  {
    title: "Full-Stack Web Developer",
    issuer: "Udemy",
    date: "2024",
    tag: "Full-Stack",
  },
  {
    title: "AWS CloudFront: Multi-Origin S3 Content Delivery",
    issuer: "Coursera",
    date: "2023",
    tag: "AWS Edge",
  },
  {
    title: "AWS S3 Storage & Security Foundations",
    issuer: "Coursera Project Network",
    date: "2023",
    tag: "AWS Cloud",
  },
  {
    title: "Web Development Training",
    issuer: "Certificate of Training",
    date: "2023",
    tag: "Engineering",
  },
];

export default function CertificationsSection() {
  return (
    <section id="section-certifications" className="py-12 px-6 md:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-3xl border border-black/[0.07] dark:border-white/[0.08] bg-white/60 dark:bg-[#0A0B0F]/70 backdrop-blur-xl p-6 sm:p-8 surface-specular"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            <span className="text-cyan-600 dark:text-cyan-400 font-semibold">08</span>
            <span className="w-4 h-px bg-cyan-500/50" aria-hidden="true" />
            <span>Credentials &amp; Training</span>
          </div>
          <span className="font-mono text-[11px] text-zinc-500">
            Cloud &amp; Full-Stack Foundations
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {CREDENTIALS.map((cred) => (
            <div
              key={cred.title}
              className="p-4 rounded-2xl border border-black/[0.06] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.02] hover:border-cyan-500/35 transition-colors flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-zinc-500">
                <span className="text-cyan-600 dark:text-cyan-400 uppercase">{cred.tag}</span>
                <span>{cred.date}</span>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100 leading-snug">
                  {cred.title}
                </h3>
                <p className="text-xs text-zinc-500 mt-1">{cred.issuer}</p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
