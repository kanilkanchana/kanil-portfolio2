"use client";

import { useState, type FC } from "react";
import { motion } from "motion/react";
import Image from "next/image";
import { useCms } from "@/components/portfolio/cms-context";
import { skillDetail } from "@/lib/skill-details";
import { useSkillHover, type BindSkill } from "./skill-hover";

const CREATIVE_TOOLS = [
  {
    name: "Autodesk 3ds Max",
    description: "3D Modeling",
    mark: "3ds",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/a/a3/Autodesk_3D_Studio_Max_Icon_from_2022_rebrand.jpg",
    accent: "border-teal-400/25 bg-teal-400/10 text-teal-300",
  },
  {
    name: "Autodesk Maya",
    description: "3D Animation",
    mark: "M",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Autodesk_Maya_version_2023_icon.jpg",
    accent: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
  },
  {
    name: "Adobe Premiere Pro",
    description: "Video Editing",
    mark: "Pr",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/4/40/Adobe_Premiere_Pro_CC_icon.svg",
    accent: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
  },
  {
    name: "Adobe After Effects",
    description: "Motion Graphics & VFX",
    mark: "Ae",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/c/cb/Adobe_After_Effects_CC_icon.svg",
    accent: "border-violet-400/25 bg-violet-400/10 text-violet-300",
  },
  {
    name: "Adobe Photoshop",
    description: "Photo Editing & Digital Design",
    mark: "Ps",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/a/af/Adobe_Photoshop_CC_icon.svg",
    accent: "border-blue-400/25 bg-blue-400/10 text-blue-300",
  },
  {
    name: "Adobe Illustrator",
    description: "Vector Graphics & Illustration",
    mark: "Ai",
    iconUrl: "https://upload.wikimedia.org/wikipedia/commons/f/fb/Adobe_Illustrator_CC_icon.svg",
    accent: "border-orange-400/25 bg-orange-400/10 text-orange-300",
  },
  {
    name: "Blender",
    description: "3D Modeling & Rendering",
    mark: "B",
    iconUrl: "https://raw.githubusercontent.com/devicons/devicon/master/icons/blender/blender-original.svg",
    accent: "border-orange-400/25 bg-orange-400/10 text-orange-300",
  },
  {
    name: "Unreal Engine",
    description: "Real-Time 3D & Game Development",
    mark: "UE",
    iconUrl: "https://raw.githubusercontent.com/devicons/devicon/master/icons/unrealengine/unrealengine-original.svg",
    accent: "border-slate-400/25 bg-slate-400/10 text-slate-100",
  },
  {
    name: "Android Studio",
    description: "Mobile App Development",
    mark: "AS",
    iconUrl: "https://raw.githubusercontent.com/devicons/devicon/master/icons/androidstudio/androidstudio-original.svg",
    accent: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  },
] as const;

// Application logos sourced from Wikimedia Commons and Devicon.
// Direct, unoptimized images avoid a proxy and preserve their original artwork.
const CreativeAppIcon: FC<{ tool: (typeof CREATIVE_TOOLS)[number] }> = ({ tool }) => {
  const [failed, setFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className={`relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border text-lg font-semibold tracking-tight ${tool.accent}`}
    >
      {failed ? (
        tool.mark
      ) : (
        <Image
          src={tool.iconUrl}
          alt=""
          width={48}
          height={48}
          unoptimized
          referrerPolicy="no-referrer"
          className={`h-full w-full object-contain ${tool.name === "Unreal Engine" ? "p-2 brightness-0 invert" : (tool.name === "Blender" || tool.name === "Android Studio") ? "p-1.5" : ""}`}
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
};

const CreativeSkills: FC<{ bind: BindSkill }> = ({ bind }) => (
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
        Additional Software & Creative Skills
      </h3>
      <div className="h-px flex-1 bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
    </div>
    <p className="mb-5 text-sm text-neutral-400">
      Software for graphic design, 3D modeling, animation, video production, real-time 3D and mobile app development.
    </p>
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {CREATIVE_TOOLS.map((tool) => (
        <li key={tool.name} className="min-w-0">
          <button
            {...bind(skillDetail(tool.name, tool.description, tool.mark, tool.accent), "creative:" + tool.name)}
            className="group flex h-full w-full min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.035] p-4 text-left transition-[background-color,border-color,box-shadow] duration-300 hover:border-cyan-300/35 hover:bg-white/[0.07] hover:shadow-[0_0_24px_rgba(34,211,238,0.07)] focus-visible:outline-2 focus-visible:outline-cyan-300"
          >
            <CreativeAppIcon tool={tool} />
            <span className="min-w-0">
              <span className="block text-sm font-medium leading-snug text-neutral-100">
                {tool.name}
              </span>
              <span className="mt-1 block text-xs leading-snug text-neutral-400">
                {tool.description}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  </motion.section>
);

const TOOLKIT_CATEGORIES = [
  {
    title: "AI & Machine Learning",
    mark: "AI",
    accent: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
    cardAccent: "hover:border-cyan-400/40",
    matches: /^(machine learning|artificial intelligence|ai|ai fundamentals|ai\/ml|deep learning|computer vision|yolo.*|onnx.*|object tracking|image processing|python|opencv|tensorflow|pytorch|scikit-learn|numpy|pandas|keras)$/i,
  },
  {
    title: "Web Development",
    mark: "</>",
    accent: "border-indigo-400/30 bg-indigo-400/10 text-indigo-300",
    cardAccent: "hover:border-indigo-400/40",
    matches: /^(web development|frontend development|front-end development|backend development|back-end development|full.stack development|responsive web( design)?|html5?|css3?|javascript|typescript|php|laravel|node(\.js|js)?|react(\.js|js)?|next(\.js|js)?|express(\.js|js)?|rest(ful)? apis?|api development|bootstrap|tailwind( css)?|fastapi|django|flask|vue(\.js)?|angular)$/i,
  },
  {
    title: "Databases",
    mark: "DB",
    accent: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
    cardAccent: "hover:border-emerald-400/40",
    matches: /^(database(s| design| management)?|sql|nosql|mongodb|mongo db|sqlite|mysql|my sql|postgres(ql)?|supabase|firebase|redis|mariadb|microsoft sql server|sql server)$/i,
  },
  {
    title: "Development Tools",
    mark: ">_",
    accent: "border-amber-400/30 bg-amber-400/10 text-amber-300",
    cardAccent: "hover:border-amber-400/40",
    matches: /^(git|github|gitlab|jupyter( ?lab| notebooks?)?|anaconda|conda|docker|kubernetes|vs code|visual studio code|postman|linux|ci\/cd|github actions|cloud computing|aws|azure|gcp|vercel|npm)$/i,
  },
] as const;

export const SkillsMarquee: FC = () => {
  const { skills } = useCms();
  const [paused, setPaused] = useState(false);
  const inspection = useSkillHover();
  const uniqueSkills = [...new Set(
    skills.filter((skill) => typeof skill === "string" && skill.trim()).map((skill) => skill.trim())
  )];

  const groups = TOOLKIT_CATEGORIES.map((category) => ({
    ...category,
    skills: uniqueSkills.filter((skill) => category.matches.test(skill)),
  }));

  // Keep newly added CMS skills visible even when no category matches.
  const otherSkills = uniqueSkills.filter(
    (skill) => !TOOLKIT_CATEGORIES.some((category) => category.matches.test(skill))
  );
  const visibleGroups = [
    ...groups,
    {
      title: "Other Technical Skills",
      mark: "+",
      accent: "border-violet-400/30 bg-violet-400/10 text-violet-300",
      cardAccent: "hover:border-violet-400/40",
      skills: otherSkills,
    },
  ].filter((group) => group.skills.length > 0);

  return (
    <div className="relative z-10 mt-16">
      <motion.section
        aria-labelledby="toolkit-heading"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <div className="mb-3 flex flex-wrap items-center gap-4">
          <h3 id="toolkit-heading" className="text-eyebrow">My Toolkit</h3>
          <div className="h-px min-w-8 flex-1 bg-gradient-to-r from-white/15 via-white/5 to-transparent" />
          <button
            type="button"
            aria-label={paused ? "Resume toolkit scrolling" : "Pause toolkit scrolling"}
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
            className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs text-neutral-300 transition-colors hover:border-white/35 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300 motion-reduce:hidden"
          >
            {paused ? "Play" : "Pause"}
          </button>
        </div>

        <p className="mb-5 text-xs text-neutral-400">Hover for a second or tap a skill to view its details.</p>

        <div
          className="group/toolkit relative flex gap-4 overflow-x-auto pb-3 [--gap:1rem] motion-safe:overflow-hidden"
          aria-label="Technical skill categories"
        >
          {[0, 1].map((copy) => (
            <div
              key={copy}
              aria-hidden={copy === 1 ? true : undefined}
              className={`flex min-w-full shrink-0 items-stretch justify-around gap-4 motion-safe:animate-marquee group-hover/toolkit:[animation-play-state:paused] ${paused || inspection.busy ? "[animation-play-state:paused]" : ""} ${copy === 1 ? "motion-reduce:hidden" : ""}`}
            >
              {visibleGroups.map((group) => (
                <section
                  key={group.title}
                  className={`relative w-[min(82vw,360px)] shrink-0 overflow-hidden rounded-2xl border border-white/20 bg-[#0b141b]/90 p-5 shadow-[0_12px_35px_rgba(0,0,0,0.22)] backdrop-blur-sm transition-colors duration-300 sm:w-[360px] md:p-6 xl:w-[400px] ${group.cardAccent}`}
                >
                  <h4 className="mb-4 text-base font-semibold leading-snug text-white">
                    <button
                      {...inspection.bind(skillDetail(group.title, "Toolkit category", group.mark, group.accent), "category:" + copy + ":" + group.title, copy === 1 ? -1 : 0)}
                      className="flex min-h-11 w-full items-center gap-3 rounded-xl text-left transition-colors hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-cyan-300"
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border font-mono text-sm font-semibold ${group.accent}`}
                      >
                        {group.mark}
                      </span>
                      <span>{group.title}</span>
                    </button>
                  </h4>

                  <ul className="flex flex-wrap items-start gap-2 border-t border-white/10 pt-4">
                    {group.skills.map((skill) => (
                      <li key={skill} className="max-w-full">
                        <button
                          {...inspection.bind(skillDetail(skill, group.title, skill.slice(0, 2).toUpperCase(), group.accent), "skill:" + copy + ":" + group.title + ":" + skill, copy === 1 ? -1 : 0)}
                          className="max-w-full break-words rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-left text-xs font-medium leading-snug text-neutral-200 transition-colors duration-200 hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-300 sm:text-sm"
                        >
                          {skill}
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ))}
        </div>
      </motion.section>

      <CreativeSkills bind={inspection.bind} />
      {inspection.popup}
    </div>
  );
};
