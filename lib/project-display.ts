import type { Project } from "@/types/portfolio-types";

export function gallery(p: Project) {
  return p.images ?? (p.image ? [{ url: p.image, hidden: false }] : []);
}

export function withImages(images: NonNullable<Project["images"]>) {
  return { images, image: images.find(i => !i.hidden && i.url.trim())?.url.trim() ?? "" };
}

export function draft(p: Project) {
  const name = p.title.trim();
  return !name || (name.toLowerCase() === "new project" && !p.description.trim()
    && !p.href.trim() && !p.subDescription.some(s => s.trim()) && !gallery(p).some(i => i.url.trim()));
}

export function latestProject(projects: Project[]) {
  const visible = projects.filter(p => !p.hidden && !draft(p));
  return visible.find(p => p.latest) ?? visible.at(-1);
}

export function publicProjects(projects: Project[]) {
  const latest = latestProject(projects);
  return projects.filter(p => !p.hidden && !draft(p)).map(p => ({
    ...p, latest: p === latest,
    ...withImages(gallery(p).filter(i => !i.hidden && i.url.trim()).map(i => ({url:i.url.trim()})))
  }));
}
