import {caseStudy,fields,webLink} from "@/lib/case-study";
import type {Project} from "@/types/portfolio-types";
export function CaseNotes({project}:{project:Project}){
 const s=caseStudy(project);
 const demo=webLink(s.demo);
 const tags=s.technologies?.split(",").map(t=>t.trim()).filter(Boolean)??[];
 return <div className="mt-5 divide-y divide-white/10">
 {(["problem","responsibilities","technologies","architecture","database","challenges","demo"] as const).map(key=>{
   const value=s[key]?.trim();
   if(key==="demo"?!demo:!value)return null;
   return <section className="py-4" key={key}>
    <h3 className="mb-2 text-base font-semibold text-cyan-200">{fields[key]}</h3>
    {key==="technologies"?<div className="flex flex-wrap gap-2">{tags.map((tag,i)=><span key={i} className="rounded-full border border-cyan-200/20 bg-cyan-300/5 px-3 py-1 text-xs">{tag}</span>)}</div>:
    key==="demo"?(/\.(mp4|webm)(\?|$)/i.test(demo)?<video controls playsInline preload="none" className="w-full rounded-xl" src={demo}/>:<a href={demo} target="_blank" rel="noopener noreferrer" className="inline-flex rounded-full border border-cyan-200/30 px-4 py-2 text-sm hover:bg-cyan-300/10">▶　Watch demo ↗</a>):
    <p className="whitespace-pre-line text-sm leading-6 text-slate-300">{value}</p>}
   </section>
 })}
 </div>
}
