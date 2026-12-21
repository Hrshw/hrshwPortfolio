import React from "react";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
import EnterpriseWorkShowcase from "@/components/sections/EnterpriseWorkShowcase";
import ProjectsSection from "@/components/sections/ProjectsSection";
import SystemDesignSection from "@/components/sections/SystemDesignSection";
import ExperienceSection from "@/components/sections/ExperienceSection";
import SkillsSection from "@/components/sections/SkillsSection";
import WritingSection from "@/components/sections/WritingSection";
import FeedbackTeaserSection from "@/components/sections/FeedbackTeaserSection";
import CertificationsSection from "@/components/sections/CertificationsSection";
import SupportSection from "@/components/support/SupportSection";
import ContactSection from "@/components/sections/ContactSection";
import StructuredData from "@/components/seo/StructuredData";
import AmbientBackgroundClient from "@/components/3d/AmbientBackgroundClient";
import UniverseScrollRail from "@/components/3d/UniverseScrollRail";
import { BlueprintDivider } from "@/components/ui/BlueprintGrid";
import VelocityTelemetryMarquee from "@/components/ui/VelocityTelemetryMarquee";
import { getAllInsights, getInsightBySlugOrNull } from "@/lib/insights";
import { readingTimeMinutes } from "@/lib/markdown-toc";

export default function Home() {
  const insights = getAllInsights().map((item) => {
    const full = getInsightBySlugOrNull(item.slug);
    return {
      slug: item.slug,
      title: item.title,
      date: item.date,
      summary: item.summary,
      tags: item.tags,
      minutes: full ? readingTimeMinutes(full.content) : 5,
    };
  });

  return (
    <main className="w-full bg-[var(--surface-canvas)] text-[var(--text-primary)] min-h-screen relative overflow-x-clip transition-colors duration-300">
      <StructuredData />

      {/* Scroll-Morphing 4,200-Particle Quantum Field & Liquid-Silk 3D Universe + GSAP/Lenis Smooth Scroll */}
      <AmbientBackgroundClient />

      {/* Ultra-compact 20px far-right edge tick rail (hover-only tooltips, zero text overlap!) */}
      <UniverseScrollRail />

      {/* Balanced atmospheric reading scrim — keeps center typography crisp while 3D quantum particles & gyro rings shine vividly */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_68%_68%_at_50%_46%,rgba(243,245,249,0.52),transparent_85%)] dark:bg-[radial-gradient(ellipse_72%_72%_at_50%_46%,rgba(5,5,8,0.55),rgba(5,5,8,0.12)_86%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(34,211,238,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(34,211,238,0.10),transparent_70%)]" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.02]" />
      </div>

      {/* Complete Narrative Flow: All Live Sections Preserved + Pinned Horizontal Enterprise Resume Showcase */}
      <div className="relative z-10 mx-auto max-w-7xl">
        <HeroSection />
        <BlueprintDivider />
        <AboutSection />
      </div>

      {/* Full-Viewport Pinned Horizontal Scroll-Scrubbed Enterprise Resume Work Theater */}
      <div className="relative z-10 max-w-7xl mx-auto">
        <BlueprintDivider />
      </div>
      <EnterpriseWorkShowcase />

      {/* Full-Bleed Scroll-Velocity-Reactive Proof Ribbon (Pacing Break) */}
      <VelocityTelemetryMarquee />

      <div className="relative z-10 mx-auto max-w-7xl">
        <ProjectsSection />
        <BlueprintDivider />
        <SystemDesignSection />
        <BlueprintDivider />
        <ExperienceSection />
        <BlueprintDivider />
        <SkillsSection />
        <BlueprintDivider />
        <WritingSection insights={insights} />
        <BlueprintDivider />
        <FeedbackTeaserSection />
        <CertificationsSection />
        <SupportSection />
        <ContactSection />
      </div>
    </main>
  );
}
