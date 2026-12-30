"use client";

import { CosmicScene, Companion } from "@/components/portfolio/cosmic-scene";
import { useRef, type FC } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { AboutBio } from "@/components/about/about-bio";
import { AboutStatCard } from "@/components/about/about-stat-card";
import { SkillsMarquee } from "@/components/about/skills-marquee";
import { SectionHeader } from "@/components/ui/section-header";
import { useCms } from "@/components/portfolio/cms-context";
import { STATS } from "@/constants/hero-constants";

export const About: FC = () => {
  const {projects, services,animation} = useCms();
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const auroraY = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);
  const auroraOpacity = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [0.2, 0.6, 0.2]
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      data-war-scope
      className="c-space section-spacing isolate relative overflow-hidden"
    >
      <CosmicScene area="aboutScene"/>
      <motion.div
        aria-hidden
        style={{ y: auroraY, opacity: auroraOpacity }}
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute left-1/4 top-1/3 h-72 w-72 rounded-full bg-royal/30 blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-coral/20 blur-[140px]" />
      </motion.div>

      <SectionHeader
        eyebrow="About"
        title={
          <>
            Computer vision and{" "}
            <span className="text-gradient">software development.</span>
          </>
        }
      />

      <div className="mt-12 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-7">
          <AboutBio />
          {animation.aboutScene === "robo-war" && <div data-war-zone="human-upper" aria-hidden="true" className="pointer-events-none hidden h-24 lg:block" />}
        </div>
        <div data-war-zone="robots" className="relative grid grid-cols-2 gap-4 lg:col-span-5">
          {STATS.map((stat, index) => (
            <AboutStatCard key={stat.label} {...stat} value={index===0 ? String(projects.length).padStart(2,"0") : index===2 ? String(services.length).padStart(2,"0") : stat.value} index={index} />
          ))}
          {animation.companion && <Companion/>}
        </div>
      </div>

      <div data-war-zone="humans" className="relative flow-root">
        <SkillsMarquee />
      </div>
    </section>
  );
};
