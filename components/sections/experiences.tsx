"use client";

import {useCms} from "@/components/portfolio/cms-context";
import {Timeline} from "@/components/portfolio/timeline";
import type {Experience} from "@/types/portfolio-types";
import {institution} from "@/lib/education";

function InstitutionMarks({item}:{item:Experience}){
  const {logoUrl,university,universityLogo}=institution(item);
  if(!logoUrl && !university && !universityLogo)return null;
  return <div className="mb-5 flex flex-wrap items-start gap-4">
    {[[logoUrl,item.job,"Campus / school"],[universityLogo,university,"Degree pathway · awarding university"]].map(([src,name,label],i)=>
      (src || (i===1 && name)) ? <div key={label} className="min-w-0 max-w-full space-y-2">
        {src && <div className="grid h-16 w-44 max-w-full place-items-center rounded-xl border border-cyan-100/30 bg-white p-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={name||label} loading="lazy" className="h-11 w-full min-w-0 object-contain"/>
        </div>}
        {i===1 && name && <p className="text-sm text-white"><span className="block text-xs text-cyan-200">{label}</span>{name}</p>}
      </div>:null)}
  </div>
}

export function Experiences(){
  const {education,experiences}=useCms();
  return <>
    {experiences.length>0 && <Timeline data={experiences}/>}
    {education.length>0 && <section id="education" className="c-space relative mx-auto max-w-7xl scroll-mt-24 py-14">
      <p className="text-eyebrow">Academic background</p>
      <h2 className="text-heading mb-8 mt-3">Education <span className="text-gradient">&amp; training</span></h2>
      <div className="grid gap-5 lg:grid-cols-2">
        {education.map((item,i)=><article key={i} className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-cyan-100/15 bg-gradient-to-br from-[#102a42] to-[#071326]">
          {item.showPhoto && item.campusPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img loading="lazy" className="aspect-[2.5/1] w-full object-cover" src={item.campusPhoto} alt={item.job+" campus"}/>
          )}
          <div className="p-5 [overflow-wrap:anywhere] md:p-7">
            <div className="mb-5 flex items-center justify-between gap-3 text-xs text-cyan-200">
              <span className="font-mono">EDU / {String(i+1).padStart(2,"0")}</span>
              <span className="rounded-full bg-cyan-200/10 px-3 py-1">{item.date}</span>
            </div>
            <InstitutionMarks item={item}/>
            <h3 className="text-xl font-semibold tracking-tight text-white">{item.title}</h3>
            <p className="mt-2 text-sm text-cyan-200">{item.job}</p>
            {item.contents.filter(Boolean).map((line,j)=><p key={j} className="mt-3 text-sm leading-relaxed text-slate-300">{line}</p>)}
          </div>
        </article>)}
      </div>
    </section>}
  </>;
}
