"use client";

import { motion } from "motion/react";
import type { ServiceCardProps } from "@/types/services-types";
import { padIndex } from "@/helpers/format-helpers";

const icons: Record<string, string> = {
  "AI & Machine Learning": "M6 6l6 6-6 6m12-12-6 6 6 6M6 6h12M6 18h12",
  "Computer Vision & Image Processing": "M3 7V3h4m10 0h4v4m0 10v4h-4M7 21H3v-4M2 12Q12 0 22 12Q12 24 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  "Web Development": "M8 7l-5 5 5 5m8-10 5 5-5 5M14 4l-4 16",
  "Backend Applications": "M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2M6 17.5h2",
  "Databases & Integrations": "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  "Mobile & Cloud Integration": "M13 6V4a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2M7 19h2M12 15h7a3 3 0 0 0 0-6 4 4 0 0 0-7.6 1A2.55 2.55 0 0 0 12 15Z",
};

export function ServiceCard({service,index,total}: ServiceCardProps) {
  const icon = icons[service.title];
  return (
    <motion.article initial={{opacity:0,y:12}} whileInView={{opacity:1,y:0}}
      viewport={{once:true,amount:0.1}} transition={{duration:0.35}}
      className="flex min-w-0 flex-col rounded-2xl border border-white/10 bg-gradient-to-br from-[#112841]/95 to-[#071429]/95 px-5 pt-5 pb-3 transition-colors hover:border-cyan-300/35 md:px-6 md:pt-6 [overflow-wrap:anywhere]">
      <div className="flex items-center justify-between">
        <span aria-hidden="true" className="grid size-10 place-items-center rounded-xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-200">
          {icon ? (
            <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d={icon}/>
              {service.title==="AI & Machine Learning" && [[6,6],[6,18],[12,12],[18,6],[18,18]].map(([x,y])=>
                <circle key={x+"-"+y} cx={x} cy={y} r="2.5" fill="#10263e"/>)}
            </svg>
          ) : service.icon ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={service.icon} alt="" width={22} height={22} loading="lazy" />
          ) : null}
        </span>
        <span className="font-mono text-[11px] tracking-wider text-slate-400">{padIndex(index+1)} / {padIndex(total)}</span>
      </div>
      <h3 className="mt-4 text-balance text-xl font-semibold leading-tight tracking-tight text-white 2xl:text-[22px]">{service.title}</h3>
      <p className="mt-2 text-sm leading-[1.55] text-slate-300">{service.description}</p>
      <ul className="my-4 space-y-1.5 text-sm leading-5 text-slate-200">
        {service.bullets.map((bullet,i)=>(
          <li key={i} className="flex items-start gap-2.5">
            <span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-cyan-300"/>{bullet}
          </li>
        ))}
      </ul>
      <div className="mt-auto border-t border-white/10 pt-1">
        <a href="#contact" className="group inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-cyan-200 hover:text-white">
          Discuss a project <span aria-hidden="true" className="motion-safe:transition-transform group-hover:translate-x-0.5">↗</span>
        </a>
      </div>
    </motion.article>
  );
}
