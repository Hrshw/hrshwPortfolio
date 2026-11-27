import React from "react";
import HeroSection from "@/components/sections/HeroSection";
import AboutSection from "@/components/sections/AboutSection";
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
import { BlueprintDivider } from "@/components/ui/BlueprintGrid";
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

      {/* Scroll-reactive 3D Liquid-Obsidian Iridescent Topographic Flow Background */}
      <AmbientBackgroundClient />

      {/* Atmospheric center reading scrim — keeps edges rich & 3D ribbon vivid while ensuring razor-sharp foreground text legibility */}
      <div className="fixed inset-0 w-full h-full pointer-events-none z-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_45%,rgba(243,245,249,0.58),transparent_85%)] dark:bg-[radial-gradient(ellipse_75%_75%_at_50%_45%,rgba(5,5,7,0.62),rgba(5,5,7,0.18)_85%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(34,211,238,0.06),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_-15%,rgba(34,211,238,0.1),transparent_70%)]" />
        <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-[0.02]" />
      </div>

      {/* Intentional narrative flow: Hook -> Who You Are -> What You Built -> How You Architect -> Track Record -> Writing -> Proof -> Reach */}
      <div className="relative z-10 mx-auto max-w-7xl">
        <HeroSection />
        <BlueprintDivider />
        <AboutSection />
        <BlueprintDivider />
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
