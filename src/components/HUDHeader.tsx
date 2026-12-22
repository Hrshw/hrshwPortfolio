"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion";
import ThemeToggle from "@/components/ThemeToggle";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  toggleUniverseMotionPaused,
  useUniverseMotionPaused,
} from "@/lib/universe-motion";
import { ensureGsapPlugins, gsap, gsapScrollTo } from "@/lib/gsap-plugins";

interface NavItem {
  label: string;
  href: string;
  sectionId?: string;
  matchPrefix?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: "About", href: "/#section-about", sectionId: "about" },
  { label: "Work", href: "/#section-enterprise", sectionId: "enterprise" },
  { label: "Architecture", href: "/system-design", sectionId: "system-design", matchPrefix: "/system-design" },
  { label: "Writing", href: "/insights", sectionId: "writing", matchPrefix: "/insights" },
  { label: "Contact", href: "/contact", sectionId: "contact", matchPrefix: "/contact" },
];

export default function HUDHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const motionPaused = useUniverseMotionPaused();
  const pathname = usePathname();
  const router = useRouter();

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);

      if (pathname !== "/") return;

      const watched = ["about", "enterprise", "projects", "system-design", "writing", "contact"];
      let current = "";
      for (const id of watched) {
        const el = document.getElementById(`section-${id}`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= 240 && rect.bottom >= 180) {
          current = id === "projects" ? "enterprise" : id;
          break;
        }
      }
      setActiveSection(current);
    };

    if (window.scrollY > 0) handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const isItemActive = (item: NavItem) => {
    if (pathname === "/") {
      return Boolean(item.sectionId && activeSection === item.sectionId);
    }
    if (item.matchPrefix && pathname.startsWith(item.matchPrefix)) {
      return true;
    }
    return false;
  };

  const handleNavClick = (event: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    setIsMobileMenuOpen(false);
    if (pathname === "/" && item.sectionId && item.href.startsWith("/#")) {
      const el = document.getElementById(`section-${item.sectionId}`);
      if (el) {
        event.preventDefault();
        gsapScrollTo(el, {
          offsetY: item.sectionId === "enterprise" ? 0 : 64,
          duration: 1.05,
        });
      }
    }
  };

  const handleLogoClick = () => {
    setIsMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push("/");
    } else {
      ensureGsapPlugins();
      gsap.to(window, {
        duration: 0.95,
        scrollTo: { y: 0, autoKill: true },
        ease: "quantumOut",
      });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? "py-2.5 bg-white/80 dark:bg-[#050507]/80 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.07]"
          : "py-4 bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="group flex items-center gap-3 min-w-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500/60 rounded-full pr-2"
        >
          <span className="relative w-8 h-8 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-display text-xs font-bold tracking-tight shrink-0 transition-transform duration-300 group-hover:scale-105">
            RS
            <span
              className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#050507]"
              title="Systems Nominal"
            />
          </span>
          <span className="hidden sm:flex flex-col leading-none">
            <span className="font-display text-sm font-semibold tracking-tight text-zinc-950 dark:text-white">
              Rahul Shekhawat
            </span>
            <span className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
              ap-south-1 · cloud &amp; ai
            </span>
          </span>
        </button>

        {/* Center Floating Nav Island */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-0.5 rounded-full px-1.5 py-1 border border-black/[0.08] dark:border-white/[0.09] bg-white/75 dark:bg-[#0B0B0F]/75 backdrop-blur-xl surface-specular"
        >
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item)}
                className={`relative px-3.5 py-1.5 text-[13px] font-medium rounded-full whitespace-nowrap transition-colors duration-200 ${
                  active
                    ? "text-white dark:text-zinc-950"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeNavPill"
                    className="absolute inset-0 rounded-full bg-zinc-950 dark:bg-white -z-10"
                    transition={{ type: "spring", stiffness: 360, damping: 32 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls: Cmd+K, Shell, Theme, Mobile Menu */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
            className="hidden sm:inline-flex items-center gap-2 h-9 px-3.5 rounded-full border border-slate-900/[0.12] dark:border-white/[0.12] bg-white/90 dark:bg-white/[0.05] hover:border-cyan-600/50 dark:hover:border-cyan-400/50 text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-all shadow-sm dark:shadow-none"
            title="Command Palette (⌘K / Ctrl+K)"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <span className="hidden lg:inline">Search</span>
            <span className="sr-only"> command palette</span>
            <kbd
              aria-hidden="true"
              className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] leading-none rounded border border-slate-900/10 dark:border-white/10 bg-slate-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-200 whitespace-nowrap tracking-wide"
            >
              ⌘ K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("open-terminal-drawer"))}
            className="hidden lg:inline-flex items-center justify-center w-9 h-9 rounded-full border border-black/[0.09] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.04] hover:border-cyan-500/50 dark:hover:border-cyan-400/50 text-zinc-600 dark:text-zinc-400 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all font-mono text-xs"
            aria-label="Open interactive shell (~)"
            title="Interactive Shell (~)"
          >
            &gt;_
          </button>

          <button
            type="button"
            onClick={() => toggleUniverseMotionPaused()}
            aria-pressed={motionPaused}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-black/[0.09] dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.04] hover:border-cyan-500/50 dark:hover:border-cyan-400/50 text-zinc-600 dark:text-zinc-300 hover:text-cyan-600 dark:hover:text-cyan-400 transition-all font-mono text-[11px]"
            aria-label={motionPaused ? "Resume 3D animations" : "Pause 3D animations"}
            title={motionPaused ? "Resume 3D & Scroll Motion" : "Pause 3D & Scroll Motion"}
          >
            {motionPaused ? "▶" : "❚❚"}
          </button>

          <ThemeToggle />

          <button
            type="button"
            className="md:hidden flex items-center justify-center w-9 h-9 rounded-full border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] text-zinc-900 dark:text-white"
            onClick={() => setIsMobileMenuOpen((v) => !v)}
            aria-expanded={isMobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 7h16M4 12h16M4 17h16"}
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Hairline scroll-progress beam */}
      <motion.div
        style={{ scaleX }}
        className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 opacity-80 pointer-events-none"
      />

      {/* Mobile Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden absolute top-full left-0 w-full bg-white/95 dark:bg-[#07070B]/95 backdrop-blur-2xl border-b border-black/[0.08] dark:border-white/[0.08] px-6 py-5 flex flex-col gap-3 shadow-2xl"
          >
            {NAV_ITEMS.map((item) => {
              const active = isItemActive(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item)}
                  className={`py-2 text-lg font-display font-medium tracking-tight transition-colors ${
                    active
                      ? "text-cyan-600 dark:text-cyan-400"
                      : "text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}

            <div className="pt-3 mt-2 border-t border-black/[0.07] dark:border-white/[0.07] flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  window.dispatchEvent(new Event("open-command-palette"));
                }}
                className="flex-1 py-2.5 px-4 rounded-xl border border-black/10 dark:border-white/10 text-xs font-mono text-zinc-700 dark:text-zinc-300"
              >
                ⌘K Quick Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  window.dispatchEvent(new Event("open-terminal-drawer"));
                }}
                className="py-2.5 px-4 rounded-xl border border-black/10 dark:border-white/10 text-xs font-mono text-cyan-600 dark:text-cyan-400"
              >
                &gt;_ Shell
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
