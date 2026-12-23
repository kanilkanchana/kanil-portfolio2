"use client";

import { useState, type FC } from "react";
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
  const { projects, projectsV2 } = useCms();
  const isMobile = useMediaQuery({ maxWidth: 1023 });
  const mounted = useHasMounted();
  const [active, setActive] = useState<Project | null>(null);

  if (!projects.length) return <section id="work" />;
  const pinned = mounted && !isMobile;

  return (
    <section id="work" className={projectsV2 ? "relative scroll-mt-24 px-3 sm:px-6 lg:px-10" : "relative"}>
      {!projectsV2 && <ProjectsHeader total={projects.length} />}

      {projectsV2 ? (
        <ProjectShowcase modalOpen={!!active} projects={projects} onOpen={setActive} />
      ) : pinned ? (
        <PinnedShowcase projects={projects} onOpen={setActive} />
      ) : (
        <div className="c-space">
          <VerticalProjects projects={projects} onOpen={setActive} />
        </div>
      )}

      {active && (
        <ProjectDetails {...active} closeModal={() => setActive(null)} />
      )}
    </section>
  );
};
