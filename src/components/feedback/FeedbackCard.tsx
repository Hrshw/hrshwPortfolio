"use client";

import React from "react";
import { motion } from "framer-motion";
import { FeedbackEntry } from "@/hooks/useFeedback";
import SpotlightCard from "@/components/ui/SpotlightCard";

const AVATAR_COLORS = [
  "from-cyan-500 to-sky-600",
  "from-violet-500 to-indigo-600",
  "from-amber-500 to-orange-600",
  "from-emerald-500 to-teal-600",
  "from-rose-500 to-pink-600",
  "from-sky-500 to-blue-600",
];

function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function StarDisplay({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          className={`w-3.5 h-3.5 ${
            i < rating ? "text-amber-400" : "text-zinc-300 dark:text-zinc-700"
          }`}
          fill="currentColor"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

const PROJECT_COLORS: Record<string, string> = {
  PulseGuard: "bg-cyan-500/10 text-cyan-700 dark:text-cyan-400 border-cyan-500/20",
  Observyze: "bg-violet-500/10 text-violet-700 dark:text-violet-400 border-violet-500/20",
  SubTrackHub: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20",
  "env-secret-lock": "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20",
  "Envint Work": "bg-sky-500/10 text-sky-700 dark:text-sky-400 border-sky-500/20",
  Other: "bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20",
};

interface FeedbackCardProps {
  feedback: FeedbackEntry;
  index: number;
}

export default function FeedbackCard({ feedback, index }: FeedbackCardProps) {
  const avatarColor = getAvatarColor(feedback.name);
  const initials = getInitials(feedback.name);
  const projectColor = feedback.project
    ? (PROJECT_COLORS[feedback.project] ?? PROJECT_COLORS.Other)
    : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <SpotlightCard accent="amber" className="h-full p-6 sm:p-7">
        <div className="h-full flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <StarDisplay rating={feedback.rating} />
            {feedback.isVerifiedCollaborator && (
              <span className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold tracking-wider uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                Verified
              </span>
            )}
          </div>

          <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-sm flex-grow">
            &ldquo;{feedback.message}&rdquo;
          </p>

          {feedback.project && (
            <div>
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-mono font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full border ${projectColor}`}
              >
                #{feedback.project}
              </span>
            </div>
          )}

          <div className="flex items-center gap-3 mt-auto pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
            <div
              className={`w-9 h-9 rounded-full bg-gradient-to-br ${avatarColor} flex items-center justify-center text-white text-xs font-bold shrink-0`}
            >
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              {feedback.linkedinUrl ? (
                <a
                  href={feedback.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-zinc-950 dark:text-white hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors truncate inline-flex items-center gap-1"
                >
                  {feedback.name}
                  <span className="text-[11px] opacity-60">↗</span>
                </a>
              ) : (
                <div className="text-sm font-semibold text-zinc-950 dark:text-white truncate">
                  {feedback.name}
                </div>
              )}

              {feedback.role && (
                <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1.5 mt-0.5">
                  <span className="truncate">{feedback.role}</span>
                  {feedback.company && (
                    <span className="px-1.5 py-0.5 rounded bg-black/[0.05] dark:bg-white/[0.07] text-[9px] font-mono text-zinc-700 dark:text-zinc-300 font-semibold uppercase shrink-0">
                      {feedback.company}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </motion.div>
  );
}
