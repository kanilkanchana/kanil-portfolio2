"use client";
import {CaseNotes} from "./case-notes";
import {siteLink} from "@/lib/case-study";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";
import { gallery } from "@/lib/project-display";
import type { ProjectDetailsProps } from "@/types/portfolio-types";

const control = "grid size-10 shrink-0 place-items-center rounded-full border border-cyan-200/25 text-xl text-cyan-100 hover:bg-cyan-300/15 focus-visible:outline-cyan-200";

export function ProjectDetails(project: ProjectDetailsProps) {
  const { title, description, subDescription, closeModal } = project;
  const href=siteLink(project);
  const dialog = useRef<HTMLDialogElement>(null);
  const photos = gallery(project).filter(item => !item.hidden && item.url.trim());
  const count = photos.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const reduced = useReducedMotion();
  const stopped = paused ?? !!reduced;

  useEffect(() => {
    const el = dialog.current!;
    const root = document.documentElement;
    const previous = root.style.overflow;
    el.showModal();
    root.style.overflow = "hidden";
    return () => {
      el.close();
      root.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    if (stopped || count < 2) return;
    const timer = window.setInterval(() => {
      setFailed(false);
      setIndex(i => (i + 1) % count);
    }, 3500);
    return () => window.clearInterval(timer);
  }, [count, stopped]);

  function step(direction: number) {
    setPaused(true);
    setFailed(false);
    setIndex(i => (i + direction + count) % count);
  }

  return (
    <dialog ref={dialog} aria-labelledby="case-title" onCancel={closeModal}
      onClick={e => { if (e.target === e.currentTarget) closeModal(); }}
      className={"fixed inset-0 m-auto max-h-none max-w-none overflow-hidden rounded-3xl border border-cyan-200/20 bg-[#071426] p-0 text-white shadow-2xl backdrop:bg-slate-950/80 backdrop:backdrop-blur-md " +
        (count ? "w-[min(94vw,82rem)]" : "w-[min(94vw,46rem)]")}>
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-white/10 px-4 py-2 sm:px-6 sm:py-3">
          <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-wide text-cyan-200">{project.category || "Case study"}</span>
          {href && <a href={href} target="_blank" rel="noopener noreferrer" className="shrink-0 rounded-full bg-cyan-300 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-200">Visit Website ↗</a>}
          <button aria-label="Close" onClick={closeModal} className={control}>×</button>
        </header>
        <div className={"grid min-h-0 overflow-y-auto overscroll-contain md:grid-rows-[minmax(0,1fr)] md:overflow-hidden " +
          (count ? "md:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]" : "")}>
          <article tabIndex={0} aria-label="Project details"
            className="min-w-0 p-5 [overflow-wrap:anywhere] focus-visible:outline-cyan-300 md:min-h-0 md:overflow-y-auto md:overscroll-contain md:p-6 lg:p-8">
            <h2 id="case-title" className="text-balance text-[clamp(1.3rem,2.1vw,2.25rem)] font-bold leading-tight tracking-tight">{title}</h2>
            <h3 className="mt-5 text-base font-semibold text-cyan-200">Project overview</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300 lg:text-base">{description}</p>
            <ul className="mt-5 space-y-2.5">
              {subDescription.filter(s => s.trim()).map((line,i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-200">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-cyan-300" />{line}
                </li>
              ))}
            </ul>
            <CaseNotes project={project}/>
          </article>
          {count > 0 && <aside aria-label="Project images"
            className="order-first flex min-h-0 min-w-0 flex-col justify-center gap-3 bg-gradient-to-br from-cyan-400/10 to-indigo-500/10 p-3 md:order-last md:border-l md:border-white/10 md:p-5">
            <h3 className="text-sm font-semibold text-cyan-200">Screenshots gallery</h3>
            <div className="relative h-[min(32dvh,52vw)] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-slate-950 md:h-[min(58dvh,34vw)] md:shrink">
              {failed ? <span className="grid h-full place-items-center text-sm text-slate-400">Image unavailable</span> :
                // eslint-disable-next-line @next/next/no-img-element
                <img key={photos[index].url} src={photos[index].url} alt={title+" · Image "+(index+1)}
                  onError={() => setFailed(true)} className="absolute inset-0 size-full object-contain" />}
            </div>
            {count > 1 && <div className="flex shrink-0 items-center justify-center gap-3 text-sm">
              <button aria-label="Previous image" className={control} onClick={()=>step(-1)}>←</button>
              <span className="font-mono text-cyan-200">{index+1} / {count}</span>
              <button aria-label="Next image" className={control} onClick={()=>step(1)}>→</button>
              <button className="rounded-full border border-white/20 px-3 py-2 hover:bg-white/10" onClick={()=>setPaused(!stopped)}>{stopped?"Play":"Pause"}</button>
            </div>}
          </aside>}
        </div>
      </div>
    </dialog>
  );
}
