import { motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Project } from "@/types/portfolio-types";
import type { ProjectListProps } from "@/types/project-types";

function Cover({ project }: { project: Project }) {
  const [failed, setFailed] = useState(false);
  if (!project.image || failed) return (
    <div className="grid h-full place-items-center bg-gradient-to-br from-cyan-300/15 to-indigo-500/20 text-6xl font-black text-white/60">
      {project.title.slice(0, 2).toUpperCase()}
    </div>
  );
  // Covers can be hosted on arbitrary CMS image domains.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={project.image} alt="" loading="lazy" onError={() => setFailed(true)}
    className="h-full w-full object-contain motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />;
}


const pad = (n: number) => String(n).padStart(2, "0");
const circle = "grid size-11 place-items-center rounded-full border border-cyan-300/50 text-xl transition-colors hover:bg-cyan-300 hover:text-slate-950 focus-visible:outline-2";
const caption = "font-mono text-[11px] uppercase tracking-widest text-cyan-200";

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
      className="relative isolate mx-auto my-10 max-w-7xl rounded-3xl border border-cyan-200/15 bg-[#071426]/90 p-4 text-white shadow-2xl sm:p-6 lg:p-[clamp(1.5rem,4svh,3rem)]"
      style={{backgroundImage:"radial-gradient(ellipse at right top, rgba(0,196,255,.14), transparent 65%),radial-gradient(ellipse at left bottom,rgba(86,74,221,.09),transparent 60%)"}}>
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3 sm:gap-4">
        <h2 className="text-sm font-semibold tracking-tight max-[360px]:text-xs sm:text-lg">Selected work</h2>
        <span className="font-mono text-xs text-cyan-300">{pad(index + 1)} / {pad(count)}</span>
        {p.latest && <span className="ml-auto rounded-full border border-cyan-300/20 bg-cyan-300/10 px-2 py-1 text-[10px] max-[360px]:px-1 font-semibold text-cyan-200 sm:px-3 sm:text-xs">Latest Project</span>}
      </div>
      <div aria-live={playing ? "off" : "polite"}>
        <motion.div key={p.id} initial={visible && !reduce ? {opacity: 0.35} : false} animate={{opacity: 1}} transition={{duration:0.45}}
          className="mt-4 grid min-w-0 grid-cols-1 items-center gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-6 lg:gap-10">
          <div className="contents md:block md:min-w-0 [overflow-wrap:anywhere]">
            <div><h3 className="text-[clamp(1.2rem,2.25vw,2.35rem)] font-semibold leading-[1.14] tracking-tight text-balance">{p.title}</h3>
            <p className="mt-2 text-xs text-slate-400 sm:text-sm">{p.category}</p></div>
            <div className="order-3 md:mt-4">
            {p.description && <div className="hidden md:block [@media(min-height:780px)]:block max-md:mb-3">
              <h4 className={caption}>Overview</h4>
              <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-300 xl:text-base">{p.description}</p>
            </div>}
            {details && <div className="mt-4 hidden lg:block [@media(max-height:740px)]:!hidden">
              <h4 className={caption}>My contribution</h4>
              <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-slate-300 xl:text-base">{details}</p>
            </div>}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold sm:text-sm md:mt-4">
              <button className="min-h-11 rounded-full bg-cyan-300 px-4 text-slate-950 hover:bg-cyan-200" onClick={() => onOpen(p)}>Read the case study →</button>
              {p.href && <a href={p.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-cyan-200 hover:underline">Visit project ↗</a>}
            </div>
            </div>
          </div>
          <button aria-label={"View details for " + p.title} onClick={() => onOpen(p)}
            className="group order-2 aspect-video max-h-[42svh] w-full min-w-0 overflow-hidden rounded-xl border border-cyan-300/25 bg-slate-950 shadow-2xl">
            <Cover project={p} />
          </button>
        </motion.div>
      </div>
      {count > 1 && <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3 text-xs font-semibold sm:gap-3 sm:text-sm">
        <button aria-label="Previous project" className={circle} onClick={() => select(index-1)}>←</button>
        <button aria-label="Next project" className={circle} onClick={() => select(index+1)}>→</button>
        <button className="rounded-full border border-cyan-300/40 px-3 py-3 hover:bg-white/10" onClick={() => {setPaused(!stopped);setShowIndex(false)}}>{stopped ? "Play" : "Pause"}</button>
        <button aria-expanded={showIndex} className="ml-auto min-h-11 text-cyan-200 hover:underline" onClick={() => setShowIndex(!showIndex)}>{showIndex ? "Close index ↑" : "All projects →"}</button>
      </div>}
      {showIndex && <div className="mt-6 grid gap-2 sm:grid-cols-2">
        {items.map((item,i) => <button key={item.id} onClick={() => select(i)} aria-current={index===i}
          className="rounded-lg border border-white/10 p-3 text-left text-sm [overflow-wrap:anywhere] hover:bg-white/10 aria-current:bg-white/10">
          <span className="mr-3 font-mono text-cyan-300">{pad(i+1)}</span>{item.title}
        </button>)}
      </div>}
    </div>
  );
}
