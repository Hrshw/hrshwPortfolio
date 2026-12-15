"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import FeedbackCard from "@/components/feedback/FeedbackCard";
import SectionHeader from "@/components/ui/SectionHeader";
import ScrollReveal3D from "@/components/ui/ScrollReveal3D";
import { useFeedback } from "@/hooks/useFeedback";

export default function FeedbackTeaserSection() {
  const { feedbacks, isLoading } = useFeedback();
  const preview = feedbacks.slice(0, 3);

  return (
    <section id="section-testimonials" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeader
          index="08"
          eyebrow="Collaborator Notes"
          title="What engineers & founders say."
          description="Notes from colleagues, founders, and collaborators on architecture decisions, execution speed, and shipping software together."
          action={
            <Link
              href="/testimonials"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/10 dark:border-white/15 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:border-cyan-500/50 hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors"
            >
              <span>View All &amp; Leave a Note</span>
              <span aria-hidden="true">→</span>
            </Link>
          }
        />

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl border border-black/[0.07] dark:border-white/[0.08] bg-white/60 dark:bg-[#0B0B0F]/60 p-7 flex flex-col gap-4 animate-pulse"
              >
                <div className="h-3.5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded" />
                <div className="space-y-2">
                  <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-full" />
                  <div className="h-3 bg-zinc-200 dark:bg-zinc-800 rounded w-5/6" />
                </div>
                <div className="h-9 w-40 bg-zinc-200 dark:bg-zinc-800 rounded-full mt-4" />
              </div>
            ))}
          </div>
        ) : preview.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 py-14 border border-dashed border-black/15 dark:border-white/15 rounded-3xl text-center">
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              Have we worked together on a build or cloud system?
            </p>
            <Link
              href="/testimonials"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs font-semibold hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
            >
              Leave a Note →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {preview.map((fb, idx) => (
              <ScrollReveal3D key={fb.id} variant={idx === 0 ? "split-left" : idx === 2 ? "split-right" : "tilt-up"}>
                <FeedbackCard feedback={fb} index={idx} />
              </ScrollReveal3D>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
