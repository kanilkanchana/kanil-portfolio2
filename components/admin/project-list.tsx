"use client";
import {caseStudy,fields,webLink,siteLink} from "@/lib/case-study";

import { areas, projectAreas } from "@/lib/project-areas";
import { gallery, withImages, draft, latestProject } from "@/lib/project-display";
import { useState } from "react";
import type { Project } from "@/types/portfolio-types";

type Props = {
  projects: Project[];
  pending: boolean;
  change: (projects: Project[]) => void;
  upload: (id: number, files: File[]) => void;
  reports: Record<number,string[]>;
  status: string;
  save: () => void;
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

export function ProjectList({ projects, pending, change, upload, reports, status, save }: Props) {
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
        const study=caseStudy(p);
        const images = gallery(p);
        const expanded = open === p.id;
        return (
          <section key={p.id} className="rounded-2xl border border-white/10 bg-white/5">
            <button aria-expanded={expanded} onClick={() => setOpen(expanded ? null : p.id)}
              className="flex w-full items-center gap-3 rounded-2xl p-4 text-left hover:bg-white/5">
              <Thumbnail key={p.image} src={p.image.trim()} />
              <span className="min-w-0 flex-1">
                {draft(p) && <span className={badge}>Draft · not published</span>}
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
              <fieldset className="md:col-span-2">
                <legend className="mb-2">Project filters · select one or more</legend>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={badge} aria-pressed={!p.areas?.length} onClick={()=>edit({areas:[]})}>Auto</button>
                  {areas.map(area => {
                    const selected = p.areas ?? [];
                    return <button type="button" key={area} aria-pressed={selected.includes(area)}
                      className="rounded-full border border-white/20 px-3 py-2 text-xs aria-pressed:bg-cyan-300 aria-pressed:text-slate-950"
                      onClick={()=>edit({areas:selected.includes(area)?selected.filter(a=>a!==area):[...selected,area]})}>{area}</button>;
                  })}
                </div>
                <p className="mt-2 text-xs text-slate-400">{p.areas?.length?"Selected":"Auto"} · {projectAreas(p).join(" / ")}</p>
              </fieldset>
              <label className="md:col-span-2">Project URL<input type="url" placeholder={siteLink(p)||"https://"} className={input} value={p.href} onChange={e => edit({href:e.target.value})} /></label>
              <fieldset disabled={pending} className="min-w-0 space-y-3 rounded-2xl border border-cyan-300/20 bg-slate-950/40 p-4 md:col-span-2">
                <legend className="px-2 font-semibold text-cyan-100">Project images</legend>
                <label className="block">Add images · JPG, PNG or WebP · 5 MB each
                  <input type="file" multiple accept="image/jpeg,image/png,image/webp"
                    className="mt-2 block w-full rounded-xl border border-dashed border-cyan-300/40 p-2 file:mr-2 file:rounded-lg file:bg-cyan-300 file:px-3 file:py-2 file:text-slate-950"
                    onChange={e=>{
                      const files=Array.from(e.target.files ?? []);
                      e.target.value="";
                      upload(p.id,files);
                    }}/>
                </label>
                <div role="status" className="space-y-1 break-words">
                  {reports[p.id]?.map((message,i)=><p key={i} className={message.startsWith("✓")?"text-emerald-300":message.startsWith("⚠")?"text-rose-300":"text-cyan-200"}>{message}</p>)}
                  <p className={status.startsWith("Save failed")?"text-rose-300":status.startsWith("✓")?"text-emerald-300":"text-cyan-200"}>{status}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button className="rounded-xl bg-cyan-300 px-4 py-2 font-bold text-slate-950 disabled:opacity-50" onClick={save}>{pending?"Working…":"Save changes"}</button>
                  <button className="rounded-xl border border-white/20 px-4 py-2" onClick={()=>edit(withImages([...images,{url:""}]))}>+ Image URL</button>
                </div>
                <p className="text-xs text-slate-400">The first visible image is the cover. Uploads are added to the gallery.</p>
                {images.map((img,i)=>{
                  const update=(values:Partial<typeof img>)=>edit(withImages(images.map((x,j)=>i===j?{...x,...values}:x)));
                  return <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-3">
                    <Thumbnail key={img.url} src={img.url.trim()}/>
                    <label className="min-w-0 flex-1 basis-44">Image {i+1} · {img.hidden?"Hidden":img.url.trim()?"Visible":"Enter URL"}
                      <input className={input} type="url" placeholder="https:// or /images/…" value={img.url} onChange={e=>update({url:e.target.value})}/>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      <button className="rounded-lg bg-cyan-300/10 px-3 py-2 text-cyan-200" onClick={()=>update({hidden:!img.hidden})}>{img.hidden?"Show":"Hide"}</button>
                      {i>0 && img.url.trim() && <button className="rounded-lg bg-white/10 px-3 py-2" onClick={()=>edit(withImages([{...img,hidden:false},...images.filter((_,j)=>i!==j)]))}>Make cover</button>}
                      <button className="rounded-lg bg-rose-400/10 px-3 py-2 text-rose-200" onClick={()=>{if(confirm("Remove Image "+(i+1)+" from this project?"))edit(withImages(images.filter((_,j)=>i!==j)))}}>Remove</button>
                    </div>
                  </div>;
                })}
              </fieldset>
              <label className="md:col-span-2">Project overview<textarea className={input} rows={3} value={p.description} onChange={e => edit({description:e.target.value})} /></label>
              <label className="md:col-span-2">Details (one per line)<textarea className={input} rows={4} value={p.subDescription.join("\n")} onChange={e => edit({subDescription:e.target.value.split("\n")})} /></label>
              <fieldset className="space-y-4 md:col-span-2">
                <legend className="px-1 text-cyan-200">Case study</legend>
                <p className="text-xs text-slate-400">Empty sections stay hidden. Use public information only.</p>
                {(Object.keys(fields) as (keyof typeof fields)[]).map(key=>{
                  const value=study[key]??"";
                  const set=(v:string)=>edit({study:{...p.study,[key]:v}});
                  return <label key={key} className="block">{fields[key]}
                    {key==="demo"||key==="technologies"?
                    <input className={input} type={key==="demo"?"url":"text"} placeholder={key==="demo"?"YouTube link or HTTPS video URL":"PHP, Laravel, MySQL"} value={value} onChange={e=>set(e.target.value)}/>:
                    <textarea className={input} rows={3} value={value} onChange={e=>set(e.target.value)}/>}
                    {key==="demo"&&value&&!webLink(value)&&<small>Enter a full HTTP or HTTPS link to show the video.</small>}
                  </label>
                })}
              </fieldset>
              <div className="flex flex-wrap gap-3 border-t border-white/10 pt-4 md:col-span-2">
                <button type="button" disabled={pending || p.hidden || draft(p)} aria-pressed={!!p.latest}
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
