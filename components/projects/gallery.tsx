"use client";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import type { Project } from "@/types/portfolio-types";
import { gallery } from "@/lib/project-display";

export function Gallery({project,playing,fit=false}:{project:Project;playing:boolean;fit?:boolean}) {
  const photos=gallery(project);
  const [current,setCurrent]=useState(0);
  const [failed,setFailed]=useState(false);
  const reduce=useReducedMotion();
  const n=photos.length;
  useEffect(()=>{
    if(n<2 || !playing || reduce)return;
    const timer=setInterval(()=>{setFailed(false);setCurrent(i=>(i+1)%n)},3500);
    return ()=>clearInterval(timer);
  },[playing,n,reduce]);
  const src=photos[current]?.url;
  const controls=n>1 && fit ? <button type="button" aria-label="Next image"
    className="absolute bottom-2 right-2 z-10 min-h-10 rounded-full border border-white/20 bg-slate-950/90 px-4 text-xs text-white hover:text-cyan-200"
    onClick={()=>{setFailed(false);setCurrent(i=>(i+1)%n)}}>Image {current+1} / {n} →</button> : null;
  if(!src || failed)return <><span className="grid h-full w-full place-items-center bg-gradient-to-br from-cyan-300/10 to-indigo-500/20 text-sm text-slate-300">Preview unavailable</span>{controls}</>;
  return <>
    {/* Remote URLs are managed by the portfolio owner. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img key={src} src={src} alt={project.title+" · Image "+(current+1)} loading="lazy" onError={()=>setFailed(true)}
      className={"absolute inset-0 size-full "+(fit?"object-contain":"object-cover object-top")}/>
    {controls}
    {n>1 && !fit && <span className="absolute bottom-2 right-2 rounded-full bg-slate-950/85 px-3 py-1 text-xs text-white">Image {current+1} / {n}</span>}
  </>;
}
