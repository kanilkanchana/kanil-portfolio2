"use client";

import { latestProject } from "@/lib/project-display";
import { useState } from "react";
import type { Project } from "@/types/portfolio-types";

type Props = {
  projects: Project[];
  pending: boolean;
  change: (projects: Project[]) => void;
  upload: (id: number, file: File) => void;
};

const input = "mt-1 block w-full rounded-xl border border-white/15 bg-slate-950/70 p-3 text-white focus:border-cyan-400";
const badge = "rounded-full bg-cyan-300/10 px-3 py-1 text-xs font-semibold text-cyan-200";

function Thumbnail({ src }: { src: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-slate-950 text-center text-xs text-slate-400">{failed ? "Unavailable" : "No image"}</span>;
  // Remote images can come from any CMS-configured host.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-14 w-20 shrink-0 rounded-lg object-cover" />;
}

export function ProjectList({ projects, pending, change, upload }: Props) {
  const [open, setOpen] = useState<number | null>(null);
  const latest = latestProject(projects);
  function add() {
    const id = Date.now();
    change([...projects, {
      id, title: "New Project", category: "Web Development", description: "",
      subDescription: [], href: "", image: "", logo: "", accent: "from-aqua/30 to-royal/10", tags: [],
    }]);
    setOpen(id);
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{projects.length} / 50 projects · Newest first</p>
        <button disabled={pending || projects.length >= 50} onClick={add} className="rounded-xl bg-cyan-400 px-4 py-2 font-semibold text-slate-950 disabled:opacity-50">+ Add Project</button>
      </div>
      {[...projects].reverse().map(p => {
        const edit = (values: Partial<Project>) =>
          change(projects.map(item => item.id === p.id ? { ...item, ...values } : item));
        const expanded = open === p.id;
        return (
          <section key={p.id} className="rounded-2xl border border-white/10 bg-white/5">
            <button aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.id)}
              className="flex w-full items-center gap-3 rounded-2xl p-4 text-left hover:bg-white/5">
              <Thumbnail key={p.image} src={p.image.trim()} />
              <span className="min-w-0 flex-1">
                {p.hidden && <span className="rounded-full bg-amber-300/10 px-3 py-1 text-xs text-amber-200">Hidden</span>}
                {latest === p && <span className={badge}>Latest Project</span>}
                <strong className="mt-1 block truncate">{p.title || "Untitled"}</strong>
                <span className="block truncate text-sm text-slate-400">{p.category}</span>
              </span>
              <span className="rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-sm font-semibold text-cyan-200">{expanded ? "Close" : "Edit"}</span>
            </button>
            {expanded && <div className="grid gap-4 border-t border-white/10 p-4 text-sm text-slate-300 md:grid-cols-2">
              <label>Title<input className={input} value={p.title} onChange={e => edit({title:e.target.value})} /></label>
              <label>Category<input className={input} value={p.category} onChange={e => edit({category:e.target.value})} /></label>
              <label className="md:col-span-2">Project URL<input type="url" placeholder="https://" className={input} value={p.href} onChange={e => edit({href:e.target.value})} /></label>
              <label>Upload image · JPG, PNG or WebP up to 5 MB
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={pending}
                  className="mt-1 block w-full cursor-pointer rounded-xl border border-dashed border-cyan-300/40 p-2 file:mr-3 file:rounded-lg file:bg-cyan-300 file:px-3 file:py-1 file:text-slate-950"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) upload(p.id, file);
                  }} />
              </label>
              <label>Image URL · filled after upload<input className={input} disabled={pending} placeholder="https:// or /images/…" value={p.image} onChange={e => edit({image:e.target.value})} /></label>
              <label className="md:col-span-2">Description<textarea className={input} rows={3} value={p.description} onChange={e => edit({description:e.target.value})} /></label>
              <label className="md:col-span-2">Details (one per line)<textarea className={input} rows={4} value={p.subDescription.join("\n")} onChange={e => edit({subDescription:e.target.value.split("\n")})} /></label>
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4 md:col-span-2">
                <button type="button" disabled={pending || p.hidden} aria-pressed={!!p.latest}
                  className="rounded-xl border border-cyan-300/40 bg-cyan-400/10 px-4 py-2.5 font-semibold text-cyan-200 hover:bg-cyan-400/20 disabled:opacity-50"
                  onClick={() => change(projects.map(item => ({...item, latest: item === p && !p.latest})))}>
                  {p.latest ? "★ Use automatic latest" : "☆ Show as Latest"}
                </button>
                <button type="button" disabled={pending}
                  className="rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 font-semibold text-white hover:bg-white/10"
                  onClick={() => edit({hidden: !p.hidden, latest: false})}>
                  {p.hidden ? "Show on website" : "Don’t Show"}
                </button>
                <button type="button" className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-4 py-2.5 font-semibold text-rose-200 hover:bg-rose-400/20 sm:ml-auto" disabled={pending} onClick={() => {
                if (confirm("Remove " + p.title + " from the portfolio?")) {
                  change(projects.filter(item => item.id !== p.id));
                  setOpen(null);
                }
              }}>Remove</button>
                <p className="w-full text-xs text-slate-400">
                  {p.hidden ? "Hidden from the website. Restore it before marking it as latest." :
                    projects.some(item => item.latest) ? "The selected project stays latest until you switch back to automatic." :
                    "Automatic · The newest visible project gets the Latest Project badge."}
                  {" "}Save changes to publish.
                </p>
              </div>
            </div>}
          </section>
        );
      })}
    </div>
  );
}
