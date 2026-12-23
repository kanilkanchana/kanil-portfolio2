import type { Project } from "@/types/portfolio-types";

export function latestProject(projects: Project[]) {
  return projects.find(p => !p.hidden && p.latest) ?? projects.findLast(p => !p.hidden);
}

export function publicProjects(projects: Project[]) {
  const latest = latestProject(projects);
  return projects.filter(p => !p.hidden).map(p => ({ ...p, latest: p === latest }));
}
