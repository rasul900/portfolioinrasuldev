"use client";

import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/home/loading-screen";
import { HeroSection } from "@/components/home/hero-section";
import { TechStackSection } from "@/components/home/tech-stack-section";
import { AboutSection } from "@/components/home/about-section";
import { SkillsSection } from "@/components/home/skills-section";
import { AchievementsSection } from "@/components/home/services-section";
import { ProjectsSection } from "@/components/home/projects-section";
import { AboutStory } from "@/components/home/about-story";
import { SkillsTrack } from "@/components/home/skills-track";
import { ProjectIndex } from "@/components/home/project-index";
import { DevDeployScene } from "@/components/home/dev-deploy-scene";
import { ScrollJourney } from "@/components/home/scroll-journey";
import { ContactFinale } from "@/components/home/contact-finale";
import { ContactSection } from "@/components/home/contact-section";
import { AnalyticsSection } from "@/components/home/analytics-section";
import { TechMarquee } from "@/components/home/tech-marquee";
import { Footer } from "@/components/layout/footer";
import { SectionDivider } from "@/components/effects/section-divider";

const MascotCompanion = dynamic(() => import("@/components/three/mascot-companion"), { ssr: false });

export function HomePageClient() {
  return (
    <>
      <LoadingScreen />
      <HeroSection />
      <TechStackSection />
      <SectionDivider />
      <AboutStory />
      <AboutSection />
      <SectionDivider />
      <SkillsSection />
      <SkillsTrack />
      <TechMarquee />
      <SectionDivider />
      <AchievementsSection />
      <SectionDivider />
      <ProjectsSection />
      <ProjectIndex />
      <ScrollJourney />
      <SectionDivider />
      <AnalyticsSection />
      <SectionDivider />
      <ContactSection />
      <ContactFinale />
      <DevDeployScene />
      <Footer />
      <MascotCompanion />
    </>
  );
}
