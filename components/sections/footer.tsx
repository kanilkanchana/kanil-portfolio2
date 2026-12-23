"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useCms } from "@/components/portfolio/cms-context";

const chat = "https://wa.me/94762988952";
const navigation = [["Home","home"],["About","about"],["Services","services"],["Projects","work"],["Certificates","certificates"],["Contact","contact"]];
const notes = [
  {title:"Start with the person", quote:"Great software feels effortless when it fits the way people already work.", detail:"I start by asking who will use the product and which part of their day could be easier."},
  {title:"Test the idea", quote:"The most useful prototype answers one question before I build the rest.", detail:"For a vision project, that can mean checking a few frames by hand before trusting a vehicle count."},
  {title:"Build for everyday use", quote:"A feature earns its place when someone can use it on a busy day.", detail:"I connect the interface to the data, test the edge cases and refine the workflow with feedback."},
];
const label = "font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200";
const link = "block py-1.5 text-sm text-slate-300 transition-colors hover:text-cyan-200 focus-visible:text-cyan-200";
const number = (i:number)=>String(i+1).padStart(2,"0");

function ProcessNotes() {
  const {name}=useCms();
  const ref=useRef<HTMLDivElement>(null);
  const reduced=useReducedMotion();
  const [active,setActive]=useState(0);
  const [open,setOpen]=useState(true);
  useEffect(()=>{
    const el=ref.current;
    if(!el || reduced)return;
    let last=-1,frame=0;
    const update=()=>{
      frame=0;
      const rect=el.getBoundingClientRect();
      const pinned=getComputedStyle(el.firstElementChild!).position==="sticky";
      const distance=pinned ? rect.height-window.innerHeight : 0;
      if(distance<=0){
        if(rect.top>window.innerHeight || rect.bottom<0)return;
      }
      const next=Math.max(0,Math.min(2,Math.floor((distance>0 ? -rect.top/distance : (window.innerHeight*0.80-rect.top)/(Math.min(rect.height,window.innerHeight)*0.85))*3)));
      if(next!==last){last=next;setActive(next);setOpen(true);}
    };
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue)};
  },[reduced]);
  function choose(i:number){setActive(i);setOpen(true)}
  return <section ref={ref} aria-label="How I work" className="process-track">
    <div className="process-stage grid items-center gap-6 py-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12">
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#102842] via-[#0a152c] to-[#1d1638] px-6 py-6 sm:px-9">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-cyan-300 via-indigo-400 to-fuchsia-400"/>
        <div className="flex items-center justify-between"><span className={label}>Notes on building</span><span aria-hidden="true" className="h-10 font-serif text-6xl text-cyan-200">“</span></div>
        <motion.blockquote key={active} initial={reduced?false:{opacity:0.5,y:6}} animate={{opacity:1,y:0}}
          className="my-5 min-h-[4em] text-balance text-xl font-semibold leading-snug tracking-tight sm:text-2xl lg:text-[clamp(1.3rem,2vw,1.85rem)]">{notes[active].quote}</motion.blockquote>
        <p className="text-sm text-slate-300">— {name}</p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
          <div className="flex gap-1">{notes.map((n,i)=><button key={n.title} onClick={()=>choose(i)} aria-pressed={i===active} aria-label={"Quote "+(i+1)} className="grid h-10 w-9 place-items-center">
            <span className={"h-1 w-full rounded-full "+(i===active?"bg-gradient-to-r from-cyan-300 to-violet-400":"bg-white/20")}/></button>)}</div>
          <button className="min-h-10 px-2 text-sm text-cyan-100 hover:text-white" onClick={()=>choose((active+1)%3)}>Next quote →</button>
        </div>
      </div>
      <div>
        <h2 className="mb-4 text-2xl font-semibold tracking-tight">How I work</h2>
        {notes.map((n,i)=>{
          const expanded=active===i && open;
          return <div key={n.title} className="border-t border-white/10 last:border-b">
            <button className="flex w-full items-center gap-4 py-3 text-left" aria-controls={"note-"+i} aria-expanded={expanded} onClick={()=>active===i?setOpen(!open):choose(i)}>
              <span className={"grid size-9 shrink-0 place-items-center rounded-lg border border-cyan-200/20 font-mono text-xs "+(expanded?"bg-cyan-200 text-slate-950":"text-cyan-200")}>{number(i)}</span>
              <span className="font-semibold">{n.title}</span><span aria-hidden="true" className="ml-auto text-xl text-cyan-200">{expanded?"−":"+"}</span>
            </button>
            <p id={"note-"+i} hidden={!expanded} className="mb-4 ml-[3.25rem] border-l border-cyan-300/40 pl-4 text-sm leading-relaxed text-slate-300">{n.detail}</p>
          </div>
        })}
      </div>
    </div>
  </section>
}

function WhatsAppIcon(){
  return <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M4 17A9.5 9.5 0 1 1 7.1 20.2L2 22Z"/>
    <path fill="currentColor" stroke="none" d="M8 6.7c.5-.2 1.1-.1 1.3.4l1 2.3c.2.6-.4 1.1-1 1.7 1 1.8 2 2.7 3.8 3.5l1.2-1.4c.3-.3.6-.2 1-.1l2 1c.5.2.5.6.4 1.1-.3 1.6-2.1 2.4-3.6 2-3.4-.8-7.1-4-7.8-7.4-.2-1.2.5-2.7 1.7-3.1Z"/>
  </svg>
}

function ContactPanel(){
  const cms=useCms();
  const email=cms.contactMethods.find(m=>m.enabled&&m.type==="email")?.value || cms.email;
  const [copy,setCopy]=useState("");
  const [closed,setClosed]=useState(false);
  const reduced=useReducedMotion();
  const ref=useRef<HTMLElement>(null);
  const shown=useInView(ref,{amount:0.1});
  const [mounted,setMounted]=useState(false);
  useEffect(()=>setMounted(true),[]);
  async function copyEmail(){
    try{await navigator.clipboard.writeText(email);setCopy("Copied ✓")}
    catch{setCopy("Select email to copy")}
  }
  return <>
    {mounted && (!shown||closed) && createPortal(<a href={chat} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
      <span className="hidden rounded-full border border-emerald-200/20 bg-[#061629]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-xl lg:block">Chat on WhatsApp</span>
      <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-700 text-white shadow-[0_6px_28px_#10b98144] transition-transform hover:scale-105 sm:size-14"><WhatsAppIcon/></span>
    </a>,document.body)}
    <section ref={ref} aria-label="Get in touch" className={closed?"py-8":"grid min-h-[90svh] items-center py-12"}>
      {closed?<button className="rounded-full border border-cyan-300/30 px-5 py-3 text-cyan-200" onClick={()=>setClosed(false)}>Show contact card ↗</button>:
      <motion.div initial={false} animate={{y:shown||reduced?0:32}} transition={{duration:0.55}}
        className="relative isolate grid overflow-hidden rounded-[2rem] border border-cyan-100/20 bg-[#08172e] shadow-2xl md:grid-cols-[0.85fr_1.15fr]"
        style={{backgroundImage:"radial-gradient(circle at 18% 28%,#155c86,transparent 42%),radial-gradient(ellipse at 95% 100%,#12454f,transparent 55%)"}}>
        <button aria-label="Close contact card" className="absolute right-4 top-4 z-10 grid size-10 place-items-center rounded-full border border-white/20 bg-slate-950/50 text-xl hover:bg-white/20" onClick={()=>setClosed(true)}>×</button>
        <div className="relative min-h-[clamp(14rem,35svh,21rem)] overflow-hidden md:min-h-[clamp(26rem,63svh,40rem)]">
          <div aria-hidden="true" className="absolute left-[8%] top-[12%] aspect-square w-[84%] rounded-full border border-cyan-100/20 shadow-[0_0_0_25px_#67e8f908,0_0_0_60px_#67e8f906]"/>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cms.photoUrl||"/profile/kanil-profile.png"} alt={cms.name} loading="lazy" className="absolute inset-0 size-full object-contain object-bottom"/>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061326] to-transparent px-6 pb-5 pt-16"><p className="font-semibold">{cms.name}</p><p className="text-xs text-cyan-200">{cms.role}</p></div>
        </div>
        <div className="flex min-w-0 flex-col justify-center px-5 py-7 sm:px-9 md:py-16 lg:px-14">
          <p className={label}>Sri Lanka · UTC +05:30</p>
          <h2 className="my-5 text-[clamp(2rem,4.6vw,4.7rem)] font-semibold leading-[1.03] tracking-[-.05em]">What are you<br/><span className="bg-gradient-to-r from-cyan-200 to-teal-300 bg-clip-text text-transparent">building?</span></h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">Tell me about your idea, the people it’s for and where you need help.</p>
          <a href={chat} target="_blank" rel="noopener noreferrer" className="mt-7 flex flex-wrap items-center gap-2 rounded-2xl bg-cyan-200 px-4 py-4 text-sm font-semibold text-slate-950 hover:bg-cyan-100"><WhatsAppIcon/> WhatsApp <span className="ml-auto">+94 76 298 8952 ↗</span></a>
          {email && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-2 text-sm"><a className="py-2 [overflow-wrap:anywhere] hover:underline" href={"mailto:"+email}>{email}</a><button className="py-2 text-xs text-cyan-200" onClick={copyEmail}>{copy||"Copy email"}</button></div>}
        </div>
      </motion.div>}
    </section>
  </>
}

export function Footer(){
  const cms=useCms();
  const projects=[...cms.projects].reverse().sort((a,b)=>Number(!!b.latest)-Number(!!a.latest)).slice(0,4);
  const extras=cms.socials.filter(s=>/^https:\/\//.test(s.url) && !projects.some(p=>p.href===s.url) && !cms.contactMethods.some(m=>m.href===s.url));
  const initials=cms.name.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("");
  return <footer className="relative mx-auto max-w-7xl px-4 pb-6 text-white sm:px-8">
    <ProcessNotes/>
    <div className="grid gap-8 border-y border-white/10 py-10 sm:grid-cols-2 lg:grid-cols-[1.2fr_.7fr_1fr_1fr]">
      <div>
        <a href="#home" className="flex items-center gap-3 text-lg font-bold"><span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-cyan-300 to-indigo-400 text-sm text-slate-950">{initials}</span>{cms.name}</a>
        <p className="my-4 max-w-xs text-sm leading-relaxed text-slate-300">Computer vision, machine learning and software development in Sri Lanka.</p>
        <div className="flex flex-wrap gap-3">{cms.contactMethods.filter(m=>m.enabled&&["github","linkedin"].includes(m.type)&&m.href.startsWith("https://")).map(m=><a key={m.id} className={link} href={m.href} target="_blank" rel="noopener noreferrer">{m.label} ↗</a>)}<a className={link} href={chat} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div>
      </div>
      <nav aria-label="Footer"><h3 className={label+" mb-3"}>Navigation</h3>{navigation.map(([title,id])=><a key={id} className={link} href={"#"+id}>{title}</a>)}</nav>
      <div><h3 className={label+" mb-3"}>Featured work</h3>{projects.map(p=><a key={p.id} title={p.title} className={link} href={/^https?:\/\//.test(p.href)?p.href:"#work"}>{p.title.split(/ [–—|] | - /)[0]}</a>)}{extras.map(s=><a key={s.url} className={link} href={s.url}>{s.label}</a>)}</div>
      <div><h3 className={label+" mb-4"}>Availability</h3><p className="text-sm leading-relaxed text-emerald-200">{cms.availability}</p><p className="mt-4 text-sm text-slate-300">NIBM · Computer Science with AI</p><p className="mt-2 text-sm text-slate-400">Warakapola, Sri Lanka</p></div>
    </div>
    <ContactPanel/>
    <div className="flex items-center justify-between gap-4 border-t border-white/10 py-4 text-xs text-slate-400"><span>© {new Date().getFullYear()} {cms.name}</span><a className="mr-14 py-2 text-cyan-200 lg:mr-0" href="#home">Back to top ↑</a></div>
    <style>{`
      @media (min-height: 600px) and (min-width: 1024px) and (prefers-reduced-motion: no-preference), (min-height: 830px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference) {
        .process-track {height: 180svh}
        .process-stage {position:sticky; top:0; min-height:100svh; align-content:center}
      }
    `}</style>
  </footer>
}
