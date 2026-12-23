"use client";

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
      {[...projects].reverse().map((p, index) => {
        const edit = (values: Partial<Project>) =>
          change(projects.map(item => item.id === p.id ? { ...item, ...values } : item));
        const expanded = open === p.id;
        return (
          <section key={p.id} className="rounded-2xl border border-white/10 bg-white/5">
            <button aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.id)}
              className="flex w-full items-center gap-3 rounded-2xl p-4 text-left hover:bg-white/5">
              <Thumbnail key={p.image} src={p.image.trim()} />
              <span className="min-w-0 flex-1">
                {index === 0 && <span className={badge}>Latest Project</span>}
                <strong className="mt-1 block truncate">{p.title || "Untitled"}</strong>
                <span className="block truncate text-sm text-slate-400">{p.category}</span>
              </span>
              <span className="text-sm text-cyan-200">{expanded ? "Close" : "Edit"}</span>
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
              <button className="justify-self-start text-rose-300" disabled={pending} onClick={() => {
                if (confirm("Remove " + p.title + " from the portfolio?")) {
                  change(projects.filter(item => item.id !== p.id));
                  setOpen(null);
                }
              }}>Remove project</button>
            </div>}
          </section>
        );
      })}
    </div>
  );
}
