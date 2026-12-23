"use client";

import { useCms } from "@/components/portfolio/cms-context";
import { Timeline } from "@/components/portfolio/timeline";

export function Experiences() {
  const { institutions, experiences } = useCms();
  return <>
    {experiences.length > 0 && <Timeline data={experiences} />}
    {institutions.length > 0 && (
      <section id="education" aria-label="Institutions" className="c-space relative mx-auto max-w-[96rem] scroll-mt-24 py-12">
        <div className="grid gap-5 md:grid-cols-2">
          {institutions.map((item,i)=>{
            const photo = item.showPhoto && item.campusPhoto;
            return (
              <article key={i} className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-cyan-100/15 bg-[#09172b] shadow-xl">
                <div className="relative grid aspect-[1.9] place-items-center overflow-hidden bg-gradient-to-br from-[#143653] to-[#090f22]">
                  {photo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.campusPhoto} loading="lazy" alt={item.job+" campus"} className="absolute inset-0 size-full object-cover object-[50%_38%] motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"/>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071428]/65 via-transparent to-transparent"/>
                  {item.logoUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.logoUrl} loading="lazy" alt={item.job+" logo"} className={photo?"absolute bottom-4 left-4 h-11 w-32 rounded-lg bg-white p-2 object-contain shadow-lg":"relative w-3/5 max-w-80 rounded-xl bg-white p-4 object-contain"}/>
                  )}
                  {!photo && !item.logoUrl && <span className="relative text-5xl font-bold text-cyan-100">{item.job.slice(0,2).toUpperCase()}</span>}
                </div>
                <div className="grid flex-1 items-end gap-4 border-t border-white/10 p-5 [overflow-wrap:anywhere] sm:p-7 xl:grid-cols-[1fr_auto]">
                  <div>
                    <p className="mb-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-200">{item.date}</p>
                    <h2 className="text-balance text-[clamp(1.65rem,2.6vw,2.6rem)] font-semibold leading-tight tracking-tight text-white">{item.job}</h2>
                    <p className="mt-2 text-sm text-slate-300">{item.location}</p>
                  </div>
                  <p className="text-sm font-medium leading-snug text-slate-200 xl:max-w-44 xl:text-right">{item.title}</p>
                  {item.contents.map((line,j)=>line && <p className="text-sm text-slate-300 xl:col-span-2" key={j}>{line}</p>)}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    )}
  </>;
}
