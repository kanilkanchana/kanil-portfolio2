"use client";
import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import type { Experience } from "@/types/portfolio-types";
import { educationPhotos } from "@/lib/education";

export function EducationGallery({item}:{item:Experience}){
  const photos=educationPhotos(item);
  const ref=useRef<HTMLDivElement>(null);
  const visible=useInView(ref);
  const reduced=useReducedMotion();
  const [index,setIndex]=useState(0);
  const [pause,setPause]=useState<boolean|null>(null);
  const stopped=pause??!!reduced;
  const n=photos.length;
  useEffect(()=>{
    if(n<2||!visible||stopped)return;
    const timer=setInterval(()=>setIndex(i=>(i+1)%n),4500);
    return ()=>clearInterval(timer);
  },[n,visible,stopped]);
  const current=photos[index]??photos[0];
  if(!current)return null;
  function move(by:number){setPause(true);setIndex(i=>(i+by+n)%n)}
  return <div ref={ref} className="absolute inset-0">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={current.url} alt={current.caption||item.job+" photo "+(index+1)} loading="lazy"
      className="absolute inset-0 size-full object-cover object-[50%_38%]"/>
    {current.caption && <span className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/85 to-transparent px-4 pt-3 pb-8 text-sm text-white"><span className="line-clamp-2">{current.caption}</span></span>}
    {n>1 && <div className="absolute bottom-2 right-2 z-10 flex items-center rounded-full bg-slate-950/85 text-white">
      <button className="size-9" aria-label="Previous photo" onClick={()=>move(-1)}>‹</button>
      <span className="font-mono text-xs">{index+1}/{n}</span>
      <button className="size-9" aria-label="Next photo" onClick={()=>move(1)}>›</button>
      <button className="size-9 text-xs" aria-label={stopped?"Play slideshow":"Pause slideshow"} onClick={()=>setPause(!stopped)}>{stopped?"▶":"Ⅱ"}</button>
    </div>}
  </div>
}
