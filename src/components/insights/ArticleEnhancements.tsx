"use client";

import React, { useEffect, useState } from "react";

interface HeadingItem {
  id: string;
  text: string;
  depth: number;
}

/**
 * Enhances server-rendered markdown articles with:
 * 1. Sticky desktop Table of Contents with active-heading scroll spy
 * 2. One-click Copy buttons injected onto every <pre> code block
 */
export function StickyArticleToc({ headings }: { headings: HeadingItem[] }) {
  const [activeId, setActiveId] = useState<string>(headings[0]?.id ?? "");

  useEffect(() => {
    if (!headings.length) return;
    const onScroll = () => {
      let current = headings[0]?.id ?? "";
      for (const h of headings) {
        const el = document.getElementById(h.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          current = h.id;
        }
      }
      setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  if (headings.length <= 2) return null;

  return (
    <nav
      aria-label="On this page"
      className="sticky top-28 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-white/75 dark:bg-[#0B0B10]/80 backdrop-blur-xl p-5"
    >
      <p className="text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-500 mb-3.5">
        On this page
      </p>
      <ol className="space-y-2 text-xs">
        {headings.map((h) => {
          const active = activeId === h.id;
          return (
            <li key={h.id} className={h.depth === 3 ? "pl-3.5" : ""}>
              <a
                href={`#${h.id}`}
                className={`block leading-snug transition-colors ${
                  active
                    ? "text-cyan-600 dark:text-cyan-400 font-medium"
                    : "text-zinc-500 hover:text-zinc-950 dark:hover:text-zinc-200"
                }`}
              >
                {h.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CodeBlockCopyEnhancer() {
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLPreElement>("article pre");
    const cleanups: (() => void)[] = [];

    blocks.forEach((pre) => {
      if (pre.dataset.copyEnhanced === "true") return;
      pre.dataset.copyEnhanced = "true";
      pre.style.position = "relative";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Copy";
      btn.className =
        "absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[11px] font-mono text-zinc-200 transition-colors cursor-pointer";

      const onClick = async () => {
        const code = pre.querySelector("code")?.textContent ?? pre.textContent ?? "";
        try {
          await navigator.clipboard.writeText(code);
          btn.textContent = "Copied ✓";
          setTimeout(() => {
            btn.textContent = "Copy";
          }, 1800);
        } catch {
          btn.textContent = "Failed";
        }
      };

      btn.addEventListener("click", onClick);
      pre.appendChild(btn);
      cleanups.push(() => {
        btn.removeEventListener("click", onClick);
        btn.remove();
        delete pre.dataset.copyEnhanced;
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
