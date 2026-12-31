"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCms } from "@/components/portfolio/cms-context";
import type { Certificate } from "@/lib/portfolio-cms";

const wrap = (index: number, count: number) => count ? ((index % count) + count) % count : 0;

function certificateSlots(count: number, active: number) {
  if (!count) return [];
  const slots = [{ index: wrap(active, count), side: 0 }];
  if (count > 1) slots.push({ index: wrap(active + 1, count), side: 1 });
  if (count > 2) slots.push({ index: wrap(active - 1, count), side: -1 });
  return slots;
}

function CertificateArtwork({certificate, selected}: {certificate:Certificate; selected:boolean}) {
  const [failed, setFailed] = useState(false);
  return certificate.imageUrl && !failed ? (
    <img
      src={certificate.imageUrl}
      alt={selected ? certificate.title + " certificate" : ""}
      loading={selected ? "eager" : "lazy"}
      onError={()=>setFailed(true)}
      className="block h-auto w-auto max-h-full max-w-full rounded-[3px] object-contain shadow-[0_16px_45px_rgba(0,0,0,0.35)]"
    />
  ) : (
    <div className="flex h-full w-full max-w-sm flex-col items-center justify-center gap-3 px-4 text-center">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className="size-10 shrink-0 text-cyan-300 sm:size-14">
        <rect x="6" y="5" width="36" height="30" rx="4" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M14 14H34M14 20H29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        <circle cx="24" cy="30" r="6" fill="#0c2135" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M20 35L18 44L24 40L30 44L28 35" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
      <span className="line-clamp-2 text-xs font-semibold text-white sm:text-base">{certificate.title}</span>
      <span className="line-clamp-1 text-[10px] text-cyan-200/75 sm:text-xs">{certificate.issuer}</span>
      {selected && failed && <span className="text-xs text-slate-400">Image unavailable</span>}
    </div>
  );
}

function Arrow({direction, onClick}: {direction:-1|1; onClick:()=>void}) {
  return <button
    type="button"
    onClick={onClick}
    aria-label={direction === -1 ? "Previous certificate" : "Next certificate"}
    className={`absolute top-1/2 z-30 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-300/40 bg-[#081625]/95 text-cyan-100 shadow-[0_0_22px_rgba(34,211,238,0.12)] transition-colors hover:border-cyan-200 hover:bg-cyan-300/20 focus-visible:outline-2 focus-visible:outline-cyan-300 sm:size-12 ${direction === -1 ? "left-1 sm:left-6 lg:left-[11%]" : "right-1 sm:right-6 lg:right-[11%]"}`}
  >
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" aria-hidden="true">
      <path d={direction === -1 ? "M15 6L9 12L15 18" : "M9 6L15 12L9 18"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  </button>;
}

export const Certificates = () => {
  const {certificates} = useCms();
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const count = certificates.length;
  if (!count) return null;
  const activeIndex = wrap(index,count);
  const active = certificates[activeIndex];
  const verificationUrl = active.url?.trim() || "";
  const canVerify = /^https?:\/\/[^\s]+$/i.test(verificationUrl);
  const description = canVerify
    ? (active.description || "").replace(/(?:^|\s+)verify\s*[-:–]\s*(https?:\/\/\S+)\s*$/i,
        (line, link: string) => link.replace(/\/public_url\/?$/, "") === verificationUrl.replace(/\/public_url\/?$/, "") ? "" : line).trim()
    : active.description;
  const slots = certificateSlots(count,activeIndex);
  const move = (direction:-1|1) => setIndex(previous=>wrap(previous+direction,count));

  return <section id="certificates" aria-label="Certificates carousel"
    aria-roledescription="carousel"
    onKeyDown={event=>{
      if(event.key==="ArrowLeft" && count>1){event.preventDefault();move(-1);}
      if(event.key==="ArrowRight" && count>1){event.preventDefault();move(1);}
    }}
    className="c-space section-spacing relative">
    <p className="text-eyebrow">Credentials</p>
    <h2 className="text-heading mt-3 mb-8">My <span className="text-gradient">Certificates</span></h2>

    <div className="relative mx-auto w-full max-w-7xl pb-3">
      <div className="relative isolate h-[clamp(300px,67vw,610px)] overflow-hidden sm:h-[clamp(420px,51vw,610px)]" style={{perspective:"1100px"}}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.055),transparent_68%)]"/>
        <AnimatePresence initial={false}>
          {slots.map(({index:cardIndex,side})=>{
            const certificate=certificates[cardIndex];
            const selected=side===0;
            const image=<CertificateArtwork key={certificate.imageUrl||"placeholder"} certificate={certificate} selected={selected}/>;
            return <motion.div
              key={certificate.id+":"+cardIndex}
              role={selected?"group":undefined}
              aria-roledescription={selected?"slide":undefined}
              aria-label={selected?`${cardIndex+1} of ${count}`:undefined}
              initial={{opacity:0,scale:.68,x:(side*68-50)+"%"}}
              animate={{
                x:(side*67-50)+"%",
                scale:selected?1:.80,
                rotateY:reduce?0:-side*24,
                opacity:selected?1:.52,
                y:selected?0:8,
              }}
              exit={{opacity:0,scale:.68}}
              transition={reduce?{duration:0}:{type:"spring",stiffness:230,damping:29,mass:.85}}
              style={{zIndex:selected?10:2,transformStyle:"preserve-3d"}}
              className="pointer-events-none absolute inset-y-3 left-1/2 w-[76%] max-w-[820px] sm:w-[70%] lg:w-[60%]"
            >
              {selected ? (certificate.imageUrl ?
                <a href={certificate.imageUrl} target="_blank" rel="noopener noreferrer" aria-label={"Open full-size "+certificate.title} className="pointer-events-auto flex h-full w-full items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-cyan-300">{image}</a>
                : <div className="flex h-full w-full items-center justify-center">{image}</div>
              ) : (
                <button type="button" onClick={()=>setIndex(cardIndex)} aria-label={"Select "+certificate.title} tabIndex={-1} className="pointer-events-auto flex h-full w-full cursor-pointer items-center justify-center">{image}</button>
              )}
            </motion.div>;
          })}
        </AnimatePresence>
        {count>1&&<><Arrow direction={-1} onClick={()=>move(-1)}/><Arrow direction={1} onClick={()=>move(1)}/></>}
      </div>

      <div className="mx-auto mt-4 max-w-2xl px-3 text-center" aria-live="polite" aria-atomic="true">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={active.id+":"+activeIndex}
            initial={reduce?false:{opacity:0,y:8}}
            animate={{opacity:1,y:0}}
            exit={{opacity:0,y:reduce?0:-5}}
            transition={{duration:reduce?0:.18}}
            className="flex flex-col items-center">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-medium text-cyan-200">
              <span className="size-1.5 rounded-full bg-cyan-300" aria-hidden="true"/>Certificate {activeIndex+1} / {count}
            </span>
            <h3 className="text-xl font-semibold text-white sm:text-2xl">{active.title}</h3>
            <p className="mt-2 text-sm text-cyan-200/80 sm:text-base">{active.issuer}{active.year&&` · ${active.year}`}</p>
            {description && <p className="mt-3 text-sm leading-relaxed text-neutral-300">{description}</p>}
            {canVerify && (
              <a href={verificationUrl} target="_blank" rel="noopener noreferrer"
                className="group mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-400/15 transition-colors hover:bg-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-300">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2 3 6v6c0 5 6 9 9 10 3-1 9-5 9-10V6Z" />
                  <path d="m8 12 3 3 5-6" />
                </svg>
                Verify Credential
                <span aria-hidden="true" className="text-lg leading-none motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5">↗</span>
              </a>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      {count>1&&count<=12&&<div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" aria-label="Choose certificate">
        {certificates.map((certificate,i)=><button type="button" key={certificate.id+":"+i} aria-label={"Show certificate "+(i+1)} aria-current={i===activeIndex?"true":undefined} onClick={()=>setIndex(i)} className="flex h-8 min-w-7 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-cyan-300">
          <span aria-hidden="true" className={`h-2 rounded-full transition-all duration-300 ${i===activeIndex?"w-6 bg-cyan-300 shadow-[0_0_9px_rgba(103,232,249,0.65)]":"w-2 bg-slate-500 hover:bg-cyan-200"}`}/>
        </button>)}
      </div>}
    </div>
  </section>;
};
