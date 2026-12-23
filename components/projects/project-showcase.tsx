import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/types/portfolio-types";
import type { ProjectListProps } from "@/types/project-types";

function Cover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (!project.image || failed) return (
    <div className="grid h-full place-items-center bg-gradient-to-br from-amber-100/10 to-orange-900/20 text-6xl font-black text-white/60">
      {project.title.slice(0, 2).toUpperCase()}
    </div>
  );
  // Covers can be hosted on arbitrary CMS image domains.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.image} alt="" loading="lazy" onError={() => setFailed(true)}
    className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />;
}


const pad = (n: number) => String(n).padStart(2, "0");
const circle = "grid size-11 place-items-center rounded-full border border-[#ddbc8f]/50 text-xl transition-colors hover:bg-[#f6dbb4] hover:text-[#191311] focus-visible:outline-2";
const caption = "font-mono text-[11px] uppercase tracking-widest text-[#d0ad83]";

export function ProjectShowcase({ projects, onOpen, modalOpen }: ProjectListProps & { projects: Project[]; modalOpen: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.15 });
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [showIndex, setShowIndex] = useState(false);
  const [background, setBackground] = useState(false);
  const items = [...projects].sort((a,b) => Number(!!b.latest) - Number(!!a.latest));
  const count = items.length;
  const p = items[index] ?? items[0];
  const stopped = paused ?? !!reduce;
  const playing = count > 1 && visible && !stopped && !background && !modalOpen && !showIndex;

  useEffect(() => {
    const update = () => setBackground(document.hidden);
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % count), 8000);
    return () => window.clearTimeout(timer);
  }, [playing, index, count]);

  function select(i: number) {
    setIndex((i + count) % count);
    setShowIndex(false);
    setPaused(true);
  }

  if (!p) return null;
  const details = p.subDescription.filter(line => line.trim()).join(" ");
  return (
    <div ref={ref} role="region" aria-label="Featured projects" aria-roledescription="carousel"
      className="relative isolate mx-auto my-12 max-w-7xl overflow-hidden border-y border-[#dbb78e]/30 bg-[#171210] px-5 py-10 text-[#f7e5ca] sm:px-10 lg:py-16"
      style={{backgroundImage:"radial-gradient(ellipse at right top,#72371e40,transparent 65%),radial-gradient(#efb78812 1px, transparent 1px)",backgroundSize:"auto, 36px 36px"}}>
      <div aria-hidden="true" className="pointer-events-none absolute top-1/4 -right-1/4 -z-10 h-3/4 w-3/4 -rotate-12 rounded-[50%] border border-[#ddbc8f]/20 ring-1 ring-[#ddbc8f]/10 ring-offset-[24px] ring-offset-transparent" />
      <div className="flex items-center gap-5 font-mono text-xs text-[#deb98d]">
        [ {pad(index + 1)} / {pad(count)} ]
        {p.latest && <span className="rounded-full border border-[#deb98d]/40 px-3 py-1">Latest Project</span>}
      </div>
      <div aria-live={playing ? "off" : "polite"}>
        <motion.div key={p.id} initial={visible && !reduce ? {opacity: 0.35} : false} animate={{opacity: 1}} transition={{duration:0.45}}
          className="mt-5 grid items-center gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="min-w-0 break-words">
            <h3 className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{p.title}</h3>
            <p className="mt-2 font-mono text-xs text-[#d0ad83]">{p.category}</p>
            {p.description && <div className="mt-8">
              <h4 className={caption}>The question</h4>
              <p className="mt-3 line-clamp-4 leading-7 text-[#dccdbc]">{p.description}</p>
            </div>}
            {details && <div className="mt-7">
              <h4 className={caption}>My contribution</h4>
              <p className="mt-3 line-clamp-4 leading-7 text-[#dccdbc]">{details}</p>
            </div>}
            <div className="mt-7 flex flex-wrap gap-6 font-mono text-xs">
              <button className="border-b border-[#bb9269] pb-2" onClick={() => onOpen(p)}>Read the case study　→</button>
              {p.href && <a href={p.href} target="_blank" rel="noopener noreferrer" className="pb-2 hover:underline">Visit project ↗</a>}
            </div>
          </div>
          <button aria-label={"View details for " + p.title} onClick={() => onOpen(p)}
            className="group aspect-video w-full overflow-hidden rounded-xl border border-[#ddbc8f]/25 bg-[#100e0d] shadow-2xl">
            <Cover project={p} />
          </button>
        </motion.div>
      </div>
      {count > 1 && <div className="mt-8 flex flex-wrap items-center gap-3 font-mono text-xs">
        <button aria-label="Previous project" className={circle} onClick={() => select(index-1)}>←</button>
        <button aria-label="Next project" className={circle} onClick={() => select(index+1)}>→</button>
        <button className="rounded-full border border-[#ddbc8f]/40 px-4 py-3 hover:bg-white/10" onClick={() => {setPaused(!stopped);setShowIndex(false)}}>{stopped ? "Play" : "Pause"}</button>
        <button aria-expanded={showIndex} className="py-3 hover:underline sm:ml-4" onClick={() => setShowIndex(!showIndex)}>{showIndex ? "Close project index ↑" : "Open the full project index →"}</button>
      </div>}
      {showIndex && <div className="mt-6 grid gap-2 sm:grid-cols-2">
        {items.map((item,i) => <button key={item.id} onClick={() => select(i)} aria-current={index===i}
          className="rounded-lg border border-white/10 p-3 text-left text-sm hover:bg-white/10 aria-current:bg-white/10">
          <span className="mr-3 font-mono text-[#deb98d]">{pad(i+1)}</span>{item.title}
        </button>)}
      </div>}
    </div>
  );
}
