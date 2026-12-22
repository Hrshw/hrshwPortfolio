"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { capabilities } from "@/lib/capabilities";
import { getWhatsAppUrl } from "@/lib/booking";

export interface CommandInsightItem {
  slug: string;
  title: string;
  date: string;
  tags: string[];
}

interface CommandItem {
  id: string;
  group: "Actions" | "Navigation" | "Engineering Writing" | "Focus Areas";
  title: string;
  subtitle?: string;
  shortcut?: string;
  keywords: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onOpenTerminal: () => void;
  onNotify: (msg: string) => void;
  insights: CommandInsightItem[];
}

export default function CommandPalette({
  open,
  onClose,
  onOpenTerminal,
  onNotify,
  insights,
}: CommandPaletteProps) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(t);
    }
  }, [open]);

  const closeAndReset = () => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  };

  const navigate = (href: string) => {
    onClose();
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (window.location.pathname === "/") {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.push(href);
  };

  const items = useMemo<CommandItem[]>(() => {
    const actions: CommandItem[] = [
      {
        id: "action-copy-email",
        group: "Actions",
        title: "Copy Email Address",
        subtitle: "rahulsinghpilani7@gmail.com",
        shortcut: "E",
        keywords: "email copy contact mail reach rahul",
        run: async () => {
          onClose();
          try {
            await navigator.clipboard.writeText("rahulsinghpilani7@gmail.com");
            onNotify("Copied rahulsinghpilani7@gmail.com to clipboard");
          } catch {
            onNotify("Email: rahulsinghpilani7@gmail.com");
          }
        },
      },
      {
        id: "action-terminal",
        group: "Actions",
        title: "Open Interactive Shell",
        subtitle: "Launch rahul@observatory CLI drawer",
        shortcut: "~",
        keywords: "terminal shell cli bash console hack easter egg",
        run: () => {
          onClose();
          onOpenTerminal();
        },
      },
      {
        id: "action-theme",
        group: "Actions",
        title: resolvedTheme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        subtitle: "Toggle architectural alabaster / obsidian theme",
        shortcut: "T",
        keywords: "theme dark light mode appearance toggle",
        run: () => {
          setTheme(resolvedTheme === "dark" ? "light" : "dark");
          onClose();
        },
      },
      {
        id: "action-whatsapp",
        group: "Actions",
        title: "Chat on WhatsApp",
        subtitle: "Direct message · +91 7082739587",
        keywords: "whatsapp chat message phone call contact direct",
        run: () => {
          onClose();
          window.open(getWhatsAppUrl(), "_blank", "noopener,noreferrer");
          onNotify("Opening WhatsApp chat");
        },
      },
      {
        id: "action-resume",
        group: "Actions",
        title: "Open Latest Resume (PDF)",
        subtitle: "Dec 2026 PDF",
        keywords: "resume cv pdf download experience",
        run: () => {
          onClose();
          window.open("/resume.pdf", "_blank", "noopener,noreferrer");
          onNotify("Opening latest Resume PDF");
        },
      },
      {
        id: "action-github",
        group: "Actions",
        title: "Open GitHub Profile",
        subtitle: "github.com/Hrshw",
        keywords: "github code repositories open source hrshw",
        run: () => {
          onClose();
          window.open("https://github.com/Hrshw", "_blank", "noopener,noreferrer");
        },
      },
    ];

    const nav: CommandItem[] = [
      {
        id: "nav-home",
        group: "Navigation",
        title: "Home",
        subtitle: "Systems Observatory overview",
        keywords: "home top hero start",
        run: () => navigate("/"),
      },
      {
        id: "nav-projects",
        group: "Navigation",
        title: "Selected Systems",
        subtitle: "Observyze, PulseGuard, SubTrackHub, env-secret-lock",
        keywords: "projects work portfolio saas observyze pulseguard subtrackhub",
        run: () => navigate("/#section-projects"),
      },
      {
        id: "nav-arch",
        group: "Navigation",
        title: "System Design Studio",
        subtitle: "Interactive 3D & 2D cloud blueprints",
        keywords: "architecture system design aws diagram topology fargate",
        run: () => navigate("/system-design"),
      },
      {
        id: "nav-writing",
        group: "Navigation",
        title: "Engineering Insights",
        subtitle: `${insights.length} production write-ups & post-mortems`,
        keywords: "blog writing articles insights posts rss",
        run: () => navigate("/insights"),
      },
      {
        id: "nav-about",
        group: "Navigation",
        title: "About & Global Edge",
        subtitle: "Engineering dossier, GitHub activity, open source",
        keywords: "about bio dossier github globe india mumbai",
        run: () => navigate("/#section-about"),
      },
      {
        id: "nav-experience",
        group: "Navigation",
        title: "Experience Timeline",
        subtitle: "Envint, Finquant, PIEDS BITS Pilani",
        keywords: "experience career jobs timeline work history",
        run: () => navigate("/#section-experience"),
      },
      {
        id: "nav-testimonials",
        group: "Navigation",
        title: "Collaborator Notes",
        subtitle: "Verified feedback & testimonials",
        keywords: "testimonials reviews feedback notes",
        run: () => navigate("/testimonials"),
      },
      {
        id: "nav-contact",
        group: "Navigation",
        title: "Contact",
        subtitle: "Send a note or discuss architecture",
        keywords: "contact message email reach",
        run: () => navigate("/contact"),
      },
    ];

    const writing: CommandItem[] = insights.map((post) => ({
      id: `post-${post.slug}`,
      group: "Engineering Writing",
      title: post.title,
      subtitle: `${post.date} · ${post.tags.slice(0, 2).join(" / ")}`,
      keywords: `${post.title} ${post.tags.join(" ")} ${post.slug}`,
      run: () => navigate(`/insights/${post.slug}`),
    }));

    const focus: CommandItem[] = capabilities.map((cap) => ({
      id: `cap-${cap.slug}`,
      group: "Focus Areas",
      title: cap.name,
      subtitle: cap.summary,
      keywords: `${cap.name} ${cap.stack.join(" ")} ${cap.slug}`,
      run: () => navigate(`/specialization/${cap.slug}`),
    }));

    return [...actions, ...nav, ...writing, ...focus];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insights, resolvedTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 14);
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAndReset();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === "Enter" && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, filtered, activeIndex]);

  const grouped = useMemo(() => {
    const groups: { name: CommandItem["group"]; entries: { item: CommandItem; flatIndex: number }[] }[] = [];
    const map = new Map<CommandItem["group"], { item: CommandItem; flatIndex: number }[]>();
    filtered.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? [];
      list.push({ item, flatIndex });
      map.set(item.group, list);
    });
    for (const [name, entries] of map.entries()) {
      groups.push({ name, entries });
    }
    return groups;
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={closeAndReset}
          className="fixed inset-0 z-[100] bg-black/55 dark:bg-black/75 backdrop-blur-md flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl rounded-2xl border border-black/10 dark:border-white/15 bg-white/95 dark:bg-[#0B0B10]/95 shadow-2xl overflow-hidden surface-specular"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/[0.08] dark:border-white/[0.08]">
              <svg
                className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                ref={inputRef}
                id="command-palette-search"
                name="command-palette-search"
                aria-label="Search systems, articles, focus areas, or actions"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search systems, articles, focus areas, or run an action..."
                className="w-full bg-transparent text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-[10px] font-mono text-zinc-500 border border-black/10 dark:border-white/10 rounded-md">
                ESC
              </kbd>
            </div>

            {/* Results */}
            <div className="max-h-[54vh] overflow-y-auto p-2">
              {grouped.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500 font-mono">
                  No matches for &ldquo;{query}&rdquo;
                </div>
              ) : (
                grouped.map((group) => (
                  <div key={group.name} className="mb-2 last:mb-0">
                    <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500">
                      {group.name}
                    </div>
                    {group.entries.map(({ item, flatIndex }) => {
                      const active = flatIndex === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(flatIndex)}
                          onClick={() => item.run()}
                          className={`w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                            active
                              ? "bg-cyan-500/15 dark:bg-cyan-400/15 text-zinc-950 dark:text-white"
                              : "text-zinc-700 dark:text-zinc-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-medium truncate flex items-center gap-2">
                              {active && (
                                <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 dark:bg-cyan-400 shrink-0" />
                              )}
                              <span className="truncate">{item.title}</span>
                            </div>
                            {item.subtitle && (
                              <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                                {item.subtitle}
                              </div>
                            )}
                          </div>
                          {item.shortcut ? (
                            <kbd className="shrink-0 px-1.5 py-0.5 text-[10px] font-mono rounded border border-black/10 dark:border-white/10 text-zinc-500">
                              {item.shortcut}
                            </kbd>
                          ) : (
                            <span className="shrink-0 text-xs text-zinc-400 dark:text-zinc-600 font-mono">
                              ↵
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="px-4 py-2.5 border-t border-black/[0.07] dark:border-white/[0.07] bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-between text-[11px] font-mono text-zinc-500">
              <div className="flex items-center gap-3">
                <span>↑↓ navigate</span>
                <span>↵ open</span>
              </div>
              <span>Press ~ for interactive shell</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
