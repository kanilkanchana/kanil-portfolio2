import { useState } from "react";
import type { Project } from "@/types/portfolio-types";
import type { ProjectListProps } from "@/types/project-types";

function Cover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (!project.image || failed) return (
    <div className="grid h-full place-items-center bg-gradient-to-br from-cyan-400/20 via-indigo-500/20 to-fuchsia-400/20 text-6xl font-black text-white/60">
      {project.title.slice(0, 2).toUpperCase()}
    </div>
  );
  // Covers can be hosted on arbitrary CMS image domains.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.image} alt="" loading="lazy" onError={() => setFailed(true)}
    className="h-full w-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />;
}

export function ProjectGrid({ projects, onOpen }: ProjectListProps & { projects: Project[] }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-6 py-12 md:grid-cols-2 xl:grid-cols-3">
      {[...projects].reverse().map(p => (
        <article key={p.id} className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/75 transition-colors hover:border-cyan-300/50">
          <div className="relative aspect-video overflow-hidden bg-slate-950">
            <Cover project={p} />
            {p.latest && <span className="absolute left-4 top-4 rounded-full bg-cyan-300 px-3 py-1 text-xs font-bold text-slate-950">Latest Project</span>}
          </div>
          <div className="flex flex-1 flex-col break-words p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-200">{p.category}</p>
            <h3 className="mt-3 text-xl font-bold text-white">{p.title}</h3>
            <p className="mb-6 mt-3 line-clamp-3 text-sm leading-6 text-slate-300">{p.description}</p>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-sm">
              <button onClick={() => onOpen(p)} className="rounded-full bg-white/10 px-4 py-2 text-white hover:bg-white/20">View details</button>
              {p.href && <a href={p.href} target="_blank" rel="noopener noreferrer" className="text-cyan-200 hover:underline">Visit project ↗</a>}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
