"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import type { CommandInsightItem } from "@/components/CommandPalette";

const CommandPalette = dynamic(() => import("@/components/CommandPalette"), {
  ssr: false,
});
const TerminalDrawer = dynamic(() => import("@/components/TerminalDrawer"), {
  ssr: false,
});

export default function GlobalCommandLayer({
  insights,
}: {
  insights: CommandInsightItem[];
}) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTerminalOpen(false);
        setPaletteOpen((v) => !v);
        return;
      }

      // Open terminal with backtick / tilde when not focused inside an input
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (!isEditing && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === "`" || e.key === "~")) {
        e.preventDefault();
        setPaletteOpen(false);
        setTerminalOpen((v) => !v);
      }
    };

    const openPalette = () => {
      setTerminalOpen(false);
      setPaletteOpen(true);
    };
    const openTerminal = () => {
      setPaletteOpen(false);
      setTerminalOpen(true);
    };
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setToast(detail);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-palette", openPalette);
    window.addEventListener("open-terminal-drawer", openTerminal);
    window.addEventListener("portfolio-toast", onToast);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-palette", openPalette);
      window.removeEventListener("open-terminal-drawer", openTerminal);
      window.removeEventListener("portfolio-toast", onToast);
    };
  }, []);

  return (
    <>
      {paletteOpen && (
        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onOpenTerminal={() => setTerminalOpen(true)}
          onNotify={notify}
          insights={insights}
        />
      )}
      {terminalOpen && (
        <TerminalDrawer open={terminalOpen} onClose={() => setTerminalOpen(false)} />
      )}

      {/* Subtle top-bottom confirmation toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[110] px-4 py-2.5 rounded-full border border-cyan-500/30 bg-zinc-950/95 dark:bg-zinc-900/95 text-zinc-100 text-xs font-mono shadow-2xl flex items-center gap-2 backdrop-blur-xl"
            role="status"
            aria-live="polite"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
