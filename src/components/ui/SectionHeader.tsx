import React from "react";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
  headingLevel?: "h1" | "h2";
  action?: React.ReactNode;
  align?: "left" | "center";
}

/**
 * Clean, open editorial section header (Linear / Vercel style) — zero clunky boxes.
 */
export default function SectionHeader({
  index,
  eyebrow,
  title,
  description,
  headingLevel = "h2",
  action,
  align = "left",
}: SectionHeaderProps) {
  const Heading = headingLevel;
  const centered = align === "center";

  return (
    <div
      className={`mb-14 md:mb-16 ${
        centered
          ? "text-center max-w-3xl mx-auto flex flex-col items-center"
          : "flex flex-col md:flex-row md:items-end justify-between gap-6"
      }`}
    >
      <div className={centered ? "flex flex-col items-center" : "max-w-2xl"}>
        <div className="inline-flex items-center gap-2.5 mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
          <span className="text-cyan-700 dark:text-cyan-400 font-semibold">{index}</span>
          <span className="w-5 h-px bg-cyan-600/50 dark:bg-cyan-400/50" aria-hidden="true" />
          <span>{eyebrow}</span>
        </div>

        <Heading className="font-display text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.035em] leading-[1.06] text-zinc-950 dark:text-white">
          {title}
        </Heading>

        {description && (
          <p className="mt-4 text-base md:text-lg text-zinc-700 dark:text-zinc-300 font-normal leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {action && !centered && <div className="shrink-0">{action}</div>}
    </div>
  );
}
