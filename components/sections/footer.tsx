"use client";
import {VisitorCode} from "@/components/portfolio/track";
import {CvLink} from "@/components/portfolio/cv-link";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, useInView, useReducedMotion } from "motion/react";
import { useCms } from "@/components/portfolio/cms-context";

const chat = "https://wa.me/94762988952";
const navigation = [["Home","home"],["About","about"],["Services","services"],["Projects","work"],["Education","experience"],["Institutions","education"],["Certificates","certificates"],["Contact","contact"]];
const notes = [
  {title:"Start with the person", quote:"Great software feels effortless when it fits the way people already work.", detail:"I start by asking who will use the product and which part of their day could be easier."},
  {title:"Test the idea", quote:"The most useful prototype answers one question before I build the rest.", detail:"For a vision project, that can mean checking a few frames by hand before trusting a vehicle count."},
  {title:"Build for everyday use", quote:"A feature earns its place when someone can use it on a busy day.", detail:"I connect the interface to the data, test the edge cases and refine the workflow with feedback."},
];
const label = "font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-cyan-200";
const link = "block py-1 text-sm text-slate-300 transition-colors hover:text-cyan-200 focus-visible:text-cyan-200";
const number = (i:number)=>String(i+1).padStart(2,"0");

export function ProcessNotes() {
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
      if(rect.top>window.innerHeight || rect.bottom<0)return;
      const next=Math.max(0,Math.min(2,Math.floor(((window.innerHeight*0.80-rect.top)/(Math.min(rect.height,window.innerHeight)*0.85))*3)));
      if(next!==last){last=next;setActive(next);setOpen(true);}
    };
    const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();
    window.addEventListener("scroll",queue,{passive:true});
    window.addEventListener("resize",queue);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",queue);window.removeEventListener("resize",queue)};
  },[reduced]);
  function choose(i:number){setActive(i);setOpen(true)}
  return <section ref={ref} aria-label="How I work" className="process-track min-w-0">
    <div className="process-stage grid min-w-0 gap-7">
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
  const [full,setFull]=useState(false);
  const screen=useRef<HTMLDialogElement>(null);
  const finger=useRef(0);
  const armed=useRef(true);
  const back=useRef(0);
  const close=()=>{
    armed.current=false;
    setFull(false);
    window.scrollTo({top:back.current,behavior:"instant"});
  };
  useEffect(()=>{
    let previous=window.scrollY;
    const watch=()=>{
      const y=window.scrollY;
      const remaining=document.documentElement.scrollHeight-innerHeight-y;
      if(remaining>80 || (!full && y<previous && remaining>8))armed.current=true;
      if(!full && armed.current && y>previous && remaining<=2 && !document.querySelector("dialog[open]")){
        back.current=Math.max(0,y-Math.min(140,innerHeight*.16));
        armed.current=false;
        setFull(true);
      }
      previous=y;
    };
    window.addEventListener("scroll",watch,{passive:true});
    return ()=>window.removeEventListener("scroll",watch);
  },[full]);
  useEffect(()=>{
    const el=screen.current;
    if(!full||!el)return;
    const root=document.documentElement;
    const before=root.style.overflow;
    el.showModal();
    el.scrollTop=0;
    root.style.overflow="hidden";
    return ()=>{el.close();root.style.overflow=before};
  },[full]);

  const reduced=useReducedMotion();
  const ref=useRef<HTMLElement>(null);
  const shown=useInView(ref,{amount:0.1});
  const [mounted,setMounted]=useState(false);
  const chatLink=useRef<HTMLAnchorElement>(null);
  useEffect(()=>setMounted(true),[]);
  useEffect(()=>{
    const link=chatLink.current;
    const plate=document.querySelector(".kanil-photo-nameplate");
    if(!link || !plate)return;
    let frame=0;
    function position(){
      frame=0;
      if(!link || !plate)return;
      const box=plate.getBoundingClientRect();
      const bottom=link.offsetTop + link.offsetHeight;
      const near=box.bottom>link.offsetTop-12 && box.top<bottom+12;
      link.classList.toggle("compact-chat",near);
      const lift=near && box.right>link.offsetLeft-8 ? Math.max(0,bottom-box.top+12) : 0;
      link.style.transform="translateY("+(-lift)+"px)";
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(position)}
    const observer=new ResizeObserver(schedule);
    observer.observe(plate);
    observer.observe(document.body);
    position();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    return ()=>{
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
    };
  },[mounted,shown,full]);
  async function copyEmail(){
    try{await navigator.clipboard.writeText(email);setCopy("Copied ✓")}
    catch{setCopy("Select email to copy")}
  }
  const portrait=(
      <motion.div initial={false} animate={{y:full||shown||reduced?0:32}} transition={{duration:0.55}}
        className="relative isolate grid overflow-hidden rounded-[2rem] border border-cyan-100/20 bg-[#08172e] shadow-2xl md:grid-cols-[0.85fr_1.15fr]"
        style={{backgroundImage:"radial-gradient(circle at 18% 28%,#155c86,transparent 42%),radial-gradient(ellipse at 95% 100%,#12454f,transparent 55%)"}}>
        <div className="relative min-h-[clamp(14rem,35svh,21rem)] overflow-hidden md:min-h-[clamp(20rem,48svh,35rem)]">
          <div aria-hidden="true" className="absolute left-[8%] top-[12%] aspect-square w-[84%] rounded-full border border-cyan-100/20 shadow-[0_0_0_25px_#67e8f908,0_0_0_60px_#67e8f906]"/>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cms.photoUrl||"/profile/kanil-profile.png"} alt={cms.name} loading="lazy" className="absolute inset-0 size-full object-cover object-[50%_22%]"
            style={{maskImage:"linear-gradient(to right, #000 62%, transparent 100%)"}}/>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#061326] via-transparent to-transparent"/>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061326] to-transparent px-6 pb-5 pt-16"><p className="font-semibold">{cms.name}</p><p className="text-xs text-cyan-200">{cms.role}</p></div>
        </div>
        <div className="flex min-w-0 flex-col justify-center px-5 py-7 sm:px-9 md:py-9 lg:px-14">
          <p className={label}>Sri Lanka · UTC +05:30</p>
          <h2 className="my-3 text-[clamp(2rem,4vw,4rem)] font-semibold leading-[1.03] tracking-[-.05em]">What are you<br/><span className="text-cyan-200">building?</span></h2>
          <p className="max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">Tell me about your idea, the people it’s for and where you need help.</p>
          <a href={chat} target="_blank" rel="noopener noreferrer" className="mt-7 flex flex-wrap items-center gap-2 rounded-2xl bg-cyan-200 px-4 py-4 text-sm font-semibold text-slate-950 hover:bg-cyan-100"><WhatsAppIcon/> WhatsApp <span className="ml-auto">+94 76 298 8952 ↗</span></a>
          {email && <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-2 text-sm"><a className="py-2 [overflow-wrap:anywhere] hover:underline" href={"mailto:"+email}>{email}</a><button className="py-2 text-xs text-cyan-200" onClick={copyEmail}>{copy||"Copy email"}</button></div>}
        </div>
      </motion.div>
  );
  return <>
    {mounted && !shown && !full && createPortal(<a ref={chatLink} href={chat} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex items-center gap-2 sm:right-6 sm:bottom-6">
      <span className="hidden rounded-full border border-emerald-200/20 bg-[#061629]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-xl lg:block">Chat on WhatsApp</span>
      <span className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-700 text-white shadow-[0_6px_28px_#10b98144] transition-transform hover:scale-105 sm:size-14"><WhatsAppIcon/></span>
    </a>,document.body)}
    <section ref={ref} aria-label="Get in touch" className="py-8">
      <div className="relative">
        <button aria-label="Expand contact card" onClick={()=>{back.current=scrollY;setFull(true)}} className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-slate-950/75 px-4 py-2 text-xs text-white">Full screen ⤢</button>
        {portrait}
      </div>
      <FooterLinks/>
    </section>
    {full && <dialog ref={screen} aria-label="Full screen contact" onCancel={close}
      onWheel={e=>{if(e.deltaY < -2 && e.currentTarget.scrollTop<=0)close()}}
      onTouchStart={e=>{finger.current=e.touches[0].clientY}}
      onTouchMove={e=>{if(e.currentTarget.scrollTop<=0 && e.touches[0].clientY-finger.current>35)close()}}
      onKeyDown={e=>{if(["ArrowUp","PageUp"].includes(e.key)&&e.currentTarget.scrollTop<=0){e.preventDefault();close()}}}
      onClick={e=>{if((e.target as Element).closest('a[href^="#"]')){armed.current=false;setFull(false)}}}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain bg-transparent p-0 text-white backdrop:bg-transparent">
      <button aria-label="Close full screen" onClick={close} className="fixed right-4 top-4 z-50 grid size-11 place-items-center rounded-full border border-white/25 bg-slate-950/90 text-2xl hover:bg-cyan-900">×</button>
      <motion.div initial={reduced?false:{opacity:0,scale:0.985,y:16}} animate={{opacity:1,scale:1,y:0}} transition={{duration:reduced?0:0.58,ease:[0.22,1,0.36,1]}}
        className="min-h-dvh bg-[#030b19] bg-[radial-gradient(ellipse_at_top_left,#103353,transparent_60%)]">
        <div className="mx-auto flex min-h-dvh max-w-[96rem] flex-col justify-center px-3 py-4 sm:px-8 lg:px-14">
        {portrait}
        <FooterLinks/>
        </div>
      </motion.div>
    </dialog>}
  </>
}

function FooterLinks(){
  const cms=useCms();
  const projects=[...cms.projects].reverse().sort((a,b)=>Number(!!b.latest)-Number(!!a.latest)).slice(0,4);
  const extras=cms.socials.filter(s=>/^https:\/\//.test(s.url) && !projects.some(p=>p.href===s.url) && !cms.contactMethods.some(m=>m.href===s.url));
  return <>
    <div className="grid gap-6 border-b border-white/10 py-6 sm:grid-cols-2 lg:grid-cols-[1.2fr_.7fr_1fr_1fr]">
      <div>
        <a href="#home" className="flex items-center gap-3 text-lg font-bold"><img src="/favicon.ico" alt="" width="36" height="36" className="size-9 rounded-lg" />{cms.name}</a>
        <p className="my-4 max-w-xs text-sm leading-relaxed text-slate-300">Computer vision, machine learning and software development in Sri Lanka.</p>
        <div className="flex flex-wrap gap-3">{cms.contactMethods.filter(m=>m.enabled&&["github","linkedin"].includes(m.type)&&m.href.startsWith("https://")).map(m=><a key={m.id} className={link} href={m.href} target="_blank" rel="noopener noreferrer">{m.label} ↗</a>)}<a className={link} href={chat} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></div>
      </div>
      <nav aria-label="Footer"><h3 className={label+" mb-3"}>Navigation</h3>{navigation.filter(([,id])=>id!=="education"||cms.institutions.length).map(([title,id])=><a key={id} className={link} href={"#"+id}>{title}</a>)}</nav>
      <div><h3 className={label+" mb-3"}>Featured work</h3>{projects.map(p=><a key={p.id} title={p.title} className={link} href={/^https?:\/\//.test(p.href)?p.href:"#work"}>{p.title.split(/ [–—|] | - /)[0]}</a>)}{extras.map(s=><a key={s.url} className={link} href={s.url}>{s.label}</a>)}</div>
      <div><h3 className={label+" mb-4"}>Availability</h3><p className="text-sm leading-relaxed text-emerald-200">{cms.availability}</p>{cms.institutions[0] && <p className="mt-4 text-sm text-slate-300">{cms.institutions[0].job}</p>}<p className="mt-2 text-sm text-slate-400">Warakapola, Sri Lanka</p><CvLink footer/></div>
    </div>

    <div className="flex items-center justify-between gap-4 border-t border-white/10 py-4 text-xs text-slate-400"><div><span>© {new Date().getFullYear()} {cms.name}</span>
    <details className="mt-2 max-w-md"><summary className="cursor-pointer">Site analytics</summary>
    <p className="mt-2 leading-relaxed">This site uses a random monthly browser ID in local storage to record arrival and last seen times, visible-tab updates every 20 seconds, country, approximate city and device type. City estimates come from the network, without GPS. A first-party cookie links project opens and CV download requests to this monthly browser ID, including individual CV request times, counts and last activity time. The owner can privately label a browser for separate counts.</p><VisitorCode/></details></div><a className="mr-14 py-2 text-cyan-200 lg:mr-0" href="#home">Back to top ↑</a></div>
  </>
}

export function Footer(){
  return <footer className="relative mx-auto max-w-7xl px-4 text-white sm:px-8"><ContactPanel/></footer>
}
