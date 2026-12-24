"use client";
import {projectOpened} from "@/components/portfolio/track";

import { useState, type FC } from "react";
import { areas, projectAreas, type Area } from "@/lib/project-areas";
import { useMediaQuery } from "react-responsive";
import { ProjectDetails } from "@/components/portfolio/project-details";
import { PinnedShowcase } from "@/components/projects/pinned-showcase";
import { ProjectsHeader } from "@/components/projects/projects-header";
import { VerticalProjects } from "@/components/projects/vertical-projects";
import { useCms } from "@/components/portfolio/cms-context";
import { ProjectShowcase } from "@/components/projects/project-showcase";
import { useHasMounted } from "@/hooks/use-has-mounted";
import { type Project } from "@/types/portfolio-types";

export const Projects: FC = () => {
  const { projects: all, projectsV2 } = useCms();
  const [filter, setFilter] = useState<Area | "All">("All");
  const available = areas.filter(a => all.some(p => projectAreas(p).includes(a)));
  const current = filter !== "All" && available.includes(filter) ? filter : "All";
  const projects = current === "All" ? all : all.filter(p => projectAreas(p).includes(current));
  const isMobile = useMediaQuery({ maxWidth: 1023 });
  const mounted = useHasMounted();
  const [active, setActive] = useState<Project | null>(null);

  function open(p:Project){setActive(p);projectOpened(p.id)}
  if (!projects.length) return <section id="work" />;
  const pinned = mounted && !isMobile;

  return (
    <section id="work" className={projectsV2 ? "relative scroll-mt-24 px-3 sm:px-6 lg:px-10" : "relative"}>
      {!projectsV2 && <ProjectsHeader total={projects.length} />}

      {available.length > 1 && (
        <div role="group" aria-label="Filter projects" className="mx-auto mt-6 flex max-w-7xl flex-wrap justify-center gap-2 px-2">
          {(["All", ...available] as const).map(area => (
            <button key={area} aria-pressed={area === current} onClick={() => setFilter(area)}
              className="min-h-10 rounded-full border border-white/15 bg-slate-950/60 px-4 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-300/60 aria-pressed:border-cyan-300 aria-pressed:bg-cyan-300 aria-pressed:text-slate-950 sm:text-sm">
              {area}
            </button>
          ))}
        </div>
      )}
      {projectsV2 ? (
        <ProjectShowcase key={current} modalOpen={!!active} projects={projects} onOpen={open} />
      ) : pinned ? (
        <PinnedShowcase key={current} projects={projects} onOpen={open} />
      ) : (
        <div className="c-space">
          <VerticalProjects key={current} projects={projects} onOpen={open} />
        </div>
      )}

      {active && (
        <ProjectDetails {...active} closeModal={() => setActive(null)} />
      )}
    </section>
  );
};
