import React from "react";

interface BlueprintCrosshairsProps {
  className?: string;
}

/**
 * Vercel-inspired subtle + corner intersection marks for architectural framing.
 */
export function BlueprintCrosshairs({ className = "" }: BlueprintCrosshairsProps) {
  const mark =
    "pointer-events-none select-none absolute text-zinc-400/50 dark:text-zinc-600/70 font-mono text-[11px] leading-none z-20";
  return (
    <div aria-hidden="true" className={className}>
      <span className={`${mark} -top-1.5 -left-1.5`}>+</span>
      <span className={`${mark} -top-1.5 -right-1.5`}>+</span>
      <span className={`${mark} -bottom-1.5 -left-1.5`}>+</span>
      <span className={`${mark} -bottom-1.5 -right-1.5`}>+</span>
    </div>
  );
}

export function BlueprintDivider() {
  return (
    <div className="relative w-full h-px bg-black/[0.07] dark:bg-white/[0.07] my-2" aria-hidden="true">
      <span className="absolute left-0 -top-2 font-mono text-[10px] text-zinc-400/60 dark:text-zinc-600/80 select-none">
        +
      </span>
      <span className="absolute right-0 -top-2 font-mono text-[10px] text-zinc-400/60 dark:text-zinc-600/80 select-none">
        +
      </span>
    </div>
  );
}
