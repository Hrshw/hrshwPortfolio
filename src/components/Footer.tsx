import Link from "next/link";
import LinkedInBadge from "@/components/LinkedInBadge";
import { capabilities } from "@/lib/capabilities";

const EXPLORE_LINKS = [
  { label: "Home", href: "/" },
  { label: "Technical Focus", href: "/specialization" },
  { label: "System Design", href: "/system-design" },
  { label: "Engineering Insights", href: "/insights" },
  { label: "Testimonials", href: "/testimonials" },
  { label: "Contact", href: "/contact" },
];

const RESOURCE_LINKS = [
  { label: "RSS feed", href: "/rss.xml" },
  { label: "Resume (PDF)", href: "/resume", external: true },
  { label: "llms.txt", href: "/llms.txt" },
  { label: "llms-full.txt", href: "/llms-full.txt" },
  { label: "GitHub", href: "https://github.com/Hrshw", external: true },
];

export default function Footer() {
  return (
    <footer className="w-full border-t border-black/[0.07] dark:border-white/[0.08] bg-[var(--surface-canvas)] transition-colors duration-300 relative z-10">
      <div className="mx-auto max-w-7xl px-6 md:px-12 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-8">
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center font-display text-xs font-bold">
                RS
              </span>
              <p className="font-display text-base font-bold tracking-tight text-zinc-950 dark:text-white">
                Rahul Singh Shekhawat
              </p>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-xs leading-relaxed">
              Full-Stack &amp; Cloud Engineer — building AI-powered SaaS and event-driven AWS systems, and writing about how they work.
            </p>
            <Link
              href="/insights"
              className="text-xs font-mono text-cyan-600 dark:text-cyan-400 hover:underline underline-offset-4 w-fit"
            >
              Read engineering write-ups →
            </Link>
          </div>

          {/* Explore */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Explore
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {EXPLORE_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Focus areas */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Focus Areas
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {capabilities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/specialization/${c.slug}`}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </div>

          {/* Resources + LinkedIn */}
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-zinc-500">
              Resources
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              {RESOURCE_LINKS.map((l) =>
                l.external ? (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                  >
                    {l.label} ↗
                  </a>
                ) : (
                  <a
                    key={l.href}
                    href={l.href}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors w-fit"
                  >
                    {l.label}
                  </a>
                )
              )}
            </nav>
            <div className="pt-2">
              <LinkedInBadge />
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-zinc-500">
          <span>© {new Date().getFullYear()} Rahul Singh Shekhawat</span>
          <span className="flex items-center gap-3">
            <span>⌘K Command Palette</span>
            <span aria-hidden="true">·</span>
            <span>~ Interactive Shell</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
