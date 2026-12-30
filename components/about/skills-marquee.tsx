"use client";

import { type FC } from "react";
import { motion } from "motion/react";
import { Marquee } from "@/components/portfolio/marquee";
import { MARQUEE, SKILL_CHIP_CLASS } from "@/constants/about-constants";
import { useCms } from "@/components/portfolio/cms-context";

const CREATIVE_TOOLS = [
  {
    name: "Autodesk 3ds Max",
    description: "3D Modeling",
    mark: "3ds",
    accent: "border-teal-400/25 bg-teal-400/10 text-teal-300",
  },
  {
    name: "Autodesk Maya",
    description: "3D Animation",
    mark: "M",
    accent: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
  },
  {
    name: "Adobe Premiere Pro",
    description: "Video Editing",
    mark: "Pr",
    accent: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
  },
  {
    name: "Adobe After Effects",
    description: "Motion Graphics & VFX",
    mark: "Ae",
    accent: "border-violet-400/25 bg-violet-400/10 text-violet-300",
  },
] as const;

const CreativeSkills: FC = () => (
  <motion.section
    aria-labelledby="creative-skills-heading"
    initial={{ opacity: 0 }}
    whileInView={{ opacity: 1 }}
    viewport={{ once: true }}
    transition={{ duration: 0.8 }}
    className="mt-12"
  >
    <div className="mb-5 flex items-center gap-4">
      <h3 id="creative-skills-heading" className="text-eyebrow">
        Additional Creative Skills
      </h3>
      <div className="h-px flex-1 bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
    </div>
    <p className="mb-5 text-sm text-neutral-400">
      Creative software for 3D design, animation and video production.
    </p>
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {CREATIVE_TOOLS.map((tool) => (
        <li
          key={tool.name}
          className="group flex min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 transition-colors hover:border-white/25 hover:bg-white/[0.07]"
        >
          <span
            aria-hidden="true"
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border text-lg font-semibold tracking-tight ${tool.accent}`}
          >
            {tool.mark}
          </span>
          <div className="min-w-0">
            <p className="text-sm font-medium leading-snug text-neutral-100">
              {tool.name}
            </p>
            <p className="mt-1 text-xs leading-snug text-neutral-400">
              {tool.description}
            </p>
          </div>
        </li>
      ))}
    </ul>
  </motion.section>
);

const Chip: FC<{ skill: string }> = ({ skill }) => (
  <span className={SKILL_CHIP_CLASS}>{skill}</span>
);

export const SkillsMarquee: FC = () => { const skills=useCms().skills; return (
  <div className="mt-16">
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="mb-6 flex items-center justify-between"
    >
      <p className="text-eyebrow">My Toolkit</p>
      <div className="ml-6 h-px flex-1 bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
    </motion.div>

    <div className="relative overflow-hidden">
      <Marquee className={MARQUEE.forward} pauseOnHover>
        {skills.map((skill) => (
          <Chip key={skill} skill={skill} />
        ))}
      </Marquee>

      <Marquee reverse className={MARQUEE.reverse} pauseOnHover>
        {[...skills].reverse().map((skill) => (
          <Chip key={`reverse-${skill}`} skill={skill} />
        ))}
      </Marquee>

      <div className="pointer-events-none absolute inset-y-0 left-0 w-1/6 bg-gradient-to-r from-primary to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/6 bg-gradient-to-l from-primary to-transparent" />
    </div>

    <CreativeSkills />
  </div>
); };
