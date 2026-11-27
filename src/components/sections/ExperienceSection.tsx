"use client";

import React, { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import SectionHeader from "@/components/ui/SectionHeader";
import SpotlightCard from "@/components/ui/SpotlightCard";

const EXPERIENCES = [
  {
    role: "Full-Stack Developer",
    company: "Envint Services LLP",
    period: "Nov 2023 — Present",
    current: true,
    impact: ["+20% API Performance", "RAG + Atlas Vector Search", "AWS Production CI/CD"],
    description:
      "Architected scalable backend services and REST APIs in Node.js and Express.js, cutting response latency by 20%. Owned CI/CD pipelines and production AWS infrastructure (EC2, S3, Lambda) while integrating LLM retrieval pipelines with MongoDB Atlas Vector Search.",
    stack: ["Node.js", "Express.js", "AWS EC2 / S3 / Lambda", "MongoDB Vector Search", "LLMs"],
  },
  {
    role: "Software Engineer Intern",
    company: "Finquant Technologies Pvt Ltd",
    period: "Aug 2023 — Sep 2023",
    impact: ["100+ Bugs Resolved", "Cross-Platform Mobile App"],
    description:
      "Built interactive web interfaces with ASP.NET, C#, and JavaScript, systematically resolving 100+ production bugs to harden platform stability. Delivered a cross-platform jewelry marketplace mobile app using React Native.",
    stack: ["React Native", "JavaScript", "ASP.NET", "C#"],
  },
  {
    role: "Full-Stack Web Developer Intern",
    company: "PIEDS BITS Pilani — DEDSO",
    period: "2023",
    impact: ["Backend Rebuild", "Dynamic Multi-Form Workflows"],
    description:
      "Rebuilt core backend services for an event management platform and engineered dynamic multi-step form submission workflows backed by MongoDB.",
    stack: ["Node.js", "JavaScript", "MongoDB", "REST APIs"],
  },
  {
    role: "Backend Developer Intern",
    company: "PIEDS BITS Pilani — DreamSync",
    period: "2023",
    impact: ["150+ Pre-Signed S3 URLs/day", "Serverless Media Pipeline"],
    description:
      "Engineered a secure, serverless media storage service on AWS S3, AWS Lambda, and REST APIs issuing 150+ time-bound pre-signed URLs daily for private media delivery.",
    stack: ["AWS S3", "AWS Lambda", "REST APIs", "IAM"],
  },
  {
    role: "Independent Full-Stack Engineer",
    company: "Client Engineering",
    period: "2022 — 2024",
    impact: ["10+ Production Web Apps", "End-to-End Delivery"],
    description:
      "Shipped production web applications for 10+ clients using Node.js, React, and MongoDB — spanning transport booking platforms, JWT-secured referral engines, and cloud deployments.",
    stack: ["React", "Node.js", "MongoDB", "JWT", "AWS"],
  },
];

export default function ExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 75%", "end 70%"],
  });
  const railScaleY = useSpring(scrollYProgress, { stiffness: 140, damping: 24 });

  return (
    <section id="section-experience" className="py-24 md:py-32 px-6 md:px-12 relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <SectionHeader
          index="04"
          eyebrow="Career Timeline"
          title="Engineering track record."
          description="Hands-on software engineering across startups, university incubators, and production cloud systems."
        />

        <div ref={containerRef} className="relative pl-7 sm:pl-12">
          {/* Static subtle track */}
          <div
            className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-px bg-black/10 dark:bg-white/10"
            aria-hidden="true"
          />
          {/* Scroll-driven glowing cyan rail */}
          <motion.div
            style={{ scaleY: railScaleY }}
            className="absolute left-[11px] sm:left-[15px] top-3 bottom-3 w-[2px] -ml-[0.5px] origin-top bg-gradient-to-b from-cyan-400 via-sky-400 to-emerald-400 shadow-[0_0_12px_rgba(34,211,238,0.65)]"
            aria-hidden="true"
          />

          <div className="space-y-6">
            {EXPERIENCES.map((exp, idx) => (
              <motion.div
                key={`${exp.company}-${idx}`}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="relative"
              >
                {/* Milestone node */}
                <div
                  className={`absolute -left-[22px] sm:-left-[38px] top-7 w-3 h-3 rounded-full ring-4 ring-[var(--surface-canvas)] ${
                    exp.current
                      ? "bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.8)]"
                      : "bg-zinc-400 dark:bg-zinc-600"
                  }`}
                  aria-hidden="true"
                />

                <SpotlightCard accent={exp.current ? "cyan" : "emerald"} className="p-6 sm:p-7">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
                          {exp.role}
                        </h3>
                        {exp.current && (
                          <span className="px-2 py-0.5 rounded-full font-mono text-[10px] uppercase bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border border-emerald-500/25">
                            Current
                          </span>
                        )}
                      </div>
                      <p className="text-sm sm:text-base font-medium text-zinc-600 dark:text-zinc-300 mt-0.5">
                        {exp.company}
                      </p>
                    </div>

                    <span className="shrink-0 font-mono text-xs text-zinc-500 uppercase tracking-wider">
                      {exp.period}
                    </span>
                  </div>

                  {/* Quantified Impact Pills */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {exp.impact.map((badge) => (
                      <span
                        key={badge}
                        className="px-2.5 py-1 rounded-lg font-mono text-[11px] font-medium bg-cyan-500/[0.08] dark:bg-cyan-400/[0.09] text-cyan-700 dark:text-cyan-300 border border-cyan-500/20"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  <p className="text-sm sm:text-[15px] text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-3xl">
                    {exp.description}
                  </p>

                  <div className="mt-5 pt-4 border-t border-black/[0.06] dark:border-white/[0.06] flex flex-wrap gap-1.5">
                    {exp.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-0.5 rounded-full font-mono text-[11px] bg-black/[0.035] dark:bg-white/[0.045] text-zinc-600 dark:text-zinc-400"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
