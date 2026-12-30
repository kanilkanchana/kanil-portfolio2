"use client";
import {useEffect,useRef,useState,type ReactNode} from "react";
import {PRESETS,startCosmos} from "@/lib/cosmic";
import {useCms} from "./cms-context";

export function CosmicScene({area,children}:{area:"heroScene"|"aboutScene";children?:ReactNode}){
 const {animation}=useCms();
 const preset=PRESETS.find(p=>p.id===animation[area]);
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
   if(root.current && preset)return startCosmos(root.current,preset,animation.planets);
 },[preset,animation.planets]);
 if(!preset)return children??null;
 if(preset.id==="robo-war"){
   const overlay = Math.min(100, Math.max(0, animation.warOverlay ?? 65)) / 100;
   return <div key={preset.id} ref={root} aria-hidden className="pointer-events-none absolute inset-0">
     <canvas className="fallback-canvas absolute inset-0 -z-20 size-full"/>
     <canvas className="war-effects-canvas pointer-events-none absolute inset-0 z-20 size-full" style={{opacity:overlay}}/>
   </div>
 }
 return <div key={preset.id} ref={root} aria-hidden className="pointer-events-none absolute inset-0 -z-20 overflow-hidden"
 style={{opacity:preset.id==="arctic"?0.32:area==="heroScene"?1:0.72,background:preset.bg}}>
 <canvas className="fallback-canvas absolute inset-0 size-full"/>
 <canvas className="planets-canvas absolute inset-0 size-full"/>
 </div>
}

export function Walker(){
 const ref=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  const bot=ref.current!;
  const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const parts=["ll","lr","al","ar"].map(id=>bot.querySelector<SVGGElement>("#cr-"+id)!);
  let cur=scrollY,frame=0;
  function update(){
    const delta=scrollY-cur;
    const walking=!reduce && Math.abs(delta)>0.5;
    cur=walking?cur+delta*.16:scrollY;
    const p=Math.min(1,Math.max(0,cur/Math.max(1,document.documentElement.scrollHeight-innerHeight)));
    const distance=p*Math.max(0,innerWidth-bot.offsetWidth-98);
    bot.style.transform="translateX("+distance+"px)";
    bot.style.setProperty("--trail",distance+"px");
    const swing=walking?Math.sin(cur*.065)*26:0;
    parts.forEach((part,i)=>{
      part.style.transformOrigin=["29px 62px","43px 62px","20px 44px","52px 44px"][i];
      part.style.transform="rotate("+([1,-1,-.8,.8][i]*swing)+"deg)";
    });
    if(walking)bot.querySelector("svg")!.style.transform="scaleX("+Math.sign(delta)+")";
    frame=walking?requestAnimationFrame(update):0;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update)}
  schedule();
  window.addEventListener("scroll",schedule,{passive:true});
  window.addEventListener("resize",schedule);
  return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule)}
 },[]);
 return <button ref={ref} aria-label="Wave to the scroll robot" className="fixed bottom-1 left-2 z-30 w-11 sm:w-16"
 onClick={()=>ref.current?.querySelector("#cr-ar")?.animate([0,-145,-105,-145,0].map(v=>({transform:"rotate("+v+"deg)"})),950)}>
 <span className="pointer-events-none absolute bottom-0 right-1/2 h-0.5 bg-gradient-to-r from-violet-400 to-cyan-300" style={{width:"var(--trail)"}}/>
      <svg viewBox="0 0 72 82" fill="none" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="36" cy="78" rx="16" ry="3.5" fill="#53eaff" opacity=".28"/>
        <g className="cr-ll" id="cr-ll"><rect x="25" y="61" width="8" height="14" rx="4" fill="#cbd5e1"/><rect x="24" y="72" width="12" height="5.5" rx="2.75" fill="#53eaff"/></g>
        <g className="cr-lr" id="cr-lr"><rect x="39" y="61" width="8" height="14" rx="4" fill="#cbd5e1"/><rect x="38" y="72" width="12" height="5.5" rx="2.75" fill="#ae86ff"/></g>
        <g className="cr-al" id="cr-al"><rect x="13" y="42" width="7" height="17" rx="3.5" fill="#53eaff"/></g>
        <g className="cr-ar" id="cr-ar"><rect x="52" y="42" width="7" height="17" rx="3.5" fill="#ae86ff"/></g>
        <g className="cr-body" id="cr-body">
          <g className="cr-ant" id="cr-ant"><line x1="36" y1="18" x2="36" y2="8" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round"/><circle cx="36" cy="6.5" r="3.6" fill="#53eaff"/></g>
          <rect x="16" y="16" width="40" height="26" rx="11" fill="#e2e8f0"/>
          <rect x="21" y="21" width="30" height="15" rx="6" fill="#08142a"/>
          <circle className="cr-eye" cx="30" cy="28.5" r="3" fill="#53eaff"/>
          <circle className="cr-eye" cx="42" cy="28.5" r="3" fill="#ae86ff"/>
          <path d="M33.5 31.8 Q36 34.2 38.5 31.8" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
          <rect x="21" y="43" width="30" height="20" rx="8" fill="#e2e8f0"/>
          <rect x="28" y="49" width="16" height="8" rx="4" fill="#08142a"/>
          <circle cx="32.5" cy="53" r="1.8" fill="#53eaff"/>
          <rect x="36.5" y="51.7" width="4.8" height="2.6" rx="1.3" fill="#ae86ff"/>
        </g>
      </svg>
 </button>
}

export function Companion(){
 const ref=useRef<HTMLButtonElement>(null);
 const {animation}=useCms();
 const [emotion,setEmotion]=useState<"happy"|"watch"|"wow"|"scared">("happy");
 const war=animation.aboutScene==="robo-war";
 useEffect(()=>{
  const current=ref.current;
  if(!current)return;
  const node: HTMLButtonElement = current;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headNode=node.querySelector<SVGGElement>("#ai-head");
  const faceNode=node.querySelector<SVGGElement>("#ai-face");
  if(!headNode||!faceNode)return;
  const head: SVGGElement = headNode;
  const face: SVGGElement = faceNode;
  const scope=node.closest("[data-war-scope]")??node.closest(".studio-preview");
  let lastPointer=performance.now();
  let lastActivity=0;
  let target={x:0,y:0};
  let lockedUntil=0;
  let nextImpact=0;
  // Eyes lead the turn, then the head follows with a damped, frame-rate
  // independent ease. Mouse and battle targets share the same smooth path.
  let desiredX=0, desiredY=0;
  let headX=0, headY=0, eyeX=0, eyeY=0;
  let gazeFrame: number | null = null;
  let lastGazeFrame=0;
  const animateGaze=(now:number)=>{
    gazeFrame=null;
    const dt=Math.min(.05,Math.max(.001,(now-lastGazeFrame)/1000));
    lastGazeFrame=now;
    const headEase=1-Math.exp(-dt*7);
    const eyeEase=1-Math.exp(-dt*13);
    headX+=(desiredX-headX)*headEase;
    headY+=(desiredY-headY)*headEase;
    eyeX+=(desiredX-eyeX)*eyeEase;
    eyeY+=(desiredY-eyeY)*eyeEase;
    const remaining=Math.max(Math.abs(desiredX-headX),Math.abs(desiredY-headY),
      Math.abs(desiredX-eyeX),Math.abs(desiredY-eyeY));
    if(remaining<.001){headX=eyeX=desiredX;headY=eyeY=desiredY;}
    head.style.transform=`translate(${(headX*2).toFixed(3)}px,${(headY*1.8).toFixed(3)}px) rotate(${(headX*10).toFixed(3)}deg) scaleX(${(1-Math.abs(headX)*.055).toFixed(4)})`;
    face.style.transform=`translate(${(eyeX*5.8).toFixed(3)}px,${(eyeY*3.8).toFixed(3)}px)`;
    if(remaining>=.001)gazeFrame=requestAnimationFrame(animateGaze);
  };
  const setGaze=(x:number,y:number)=>{
    if(reduced)return;
    desiredX=x;desiredY=y;
    if(gazeFrame===null&&Math.max(Math.abs(x-headX),Math.abs(y-headY),Math.abs(x-eyeX),Math.abs(y-eyeY))>.001){
      lastGazeFrame=performance.now();
      gazeFrame=requestAnimationFrame(animateGaze);
    }
  };
  const lookAt=(px:number,py:number)=>{
    if(reduced)return;
    const b=node.getBoundingClientRect();
    setGaze(Math.tanh((px-b.left-b.width/2)/180),Math.tanh((py-b.top-b.height*.42)/160));
  };
  function look(e:PointerEvent){
    lastPointer=performance.now();
    if(lastPointer<lockedUntil)return;
    setEmotion("happy");
    lookAt(e.clientX,e.clientY);
  }
  function onWar(event:Event){
    const detail=(event as CustomEvent<{kind:string;x:number;y:number;radius?:number}>).detail;
    if(!detail||!Number.isFinite(detail.x)||!Number.isFinite(detail.y))return;
    const now=performance.now();
    if(detail.kind==="activity"){
      target={x:detail.x,y:detail.y};
      lastActivity=now;
      return;
    }
    if(detail.kind!=="blast"&&detail.kind!=="impact")return;
    const b=node.getBoundingClientRect();
    const near=Math.hypot(detail.x-(b.left+b.width/2),detail.y-(b.top+b.height/2))<=(detail.radius??75)+30;
    if(detail.kind==="impact"&&(!near||now<nextImpact||now<lockedUntil))return;
    nextImpact=now+2200;
    lockedUntil=now+(near?1900:1600);
    lookAt(detail.x,detail.y);
    setEmotion(near?"scared":"wow");
    if(!reduced){
      node.getAnimations().forEach(a=>a.cancel());
      node.animate(near?[
        {transform:"translate(0,0) scale(1)"},
        {transform:"translate(-7px,9px) rotate(-9deg) scale(.85)"},
        {transform:"translate(6px,7px) rotate(7deg) scale(.87)"},
        {transform:"translate(-3px,6px) rotate(-4deg) scale(.9)"},
        {transform:"translate(0,0) scale(1)"}
      ]:[{transform:"translateY(0)"},{transform:"translateY(-19px) rotate(6deg) scale(1.05)"},{transform:"translateY(0)"}],
      {duration:near?750:620,easing:"ease-out"});
    }
  }
  const timer=window.setInterval(()=>{
    const now=performance.now();
    if(now<lockedUntil)return;
    if(war&&now-lastPointer>1800&&now-lastActivity<3500){
      setEmotion("watch");
      lookAt(target.x,target.y);
    }else{
      setEmotion("happy");
      if(now-lastPointer>3500)setGaze(0,0);
    }
  },220);
  window.addEventListener("pointermove",look,{passive:true});
  scope?.addEventListener("portfolio-war-reaction",onWar);
  return ()=>{
    window.clearInterval(timer);
    if(gazeFrame!==null)cancelAnimationFrame(gazeFrame);
    gazeFrame=null;
    head.style.transform="";
    face.style.transform="";
    window.removeEventListener("pointermove",look);
    scope?.removeEventListener("portfolio-war-reaction",onWar);
    node.getAnimations().forEach(a=>a.cancel());
  };
 },[war]);
 return <button type="button" ref={ref} data-war-companion aria-label={war?"Make the AI robot react to an EMP blast":"Make the AI robot jump"} className="relative col-span-2 mx-auto my-2 rounded-3xl drop-shadow-[0_0_18px_#38bdf85e]"
 onClick={()=>{if(!war&&!matchMedia("(prefers-reduced-motion: reduce)").matches)ref.current?.animate([{transform:"translateY(0)"},{transform:"translateY(-16px) rotate(9deg)"},{transform:"translateY(0)"}],500)}}>
        {war&&(emotion==="scared"||emotion==="wow")&&<span aria-hidden className={`pointer-events-none absolute -top-3 right-0 z-10 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-lg ${emotion==="scared"?"border-amber-300/50 bg-slate-950 text-amber-200":"border-cyan-300/45 bg-slate-950 text-cyan-200"}`}>{emotion==="scared"?"Eek!":"Wow!"}</span>}
        <svg id="ai-svg" viewBox="0 0 120 134" fill="none" xmlns="http://www.w3.org/2000/svg" width="164" height="183">
          <defs>
            <linearGradient id="aiAccentGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#52eaff" />
              <stop offset="100%" stop-color="#af86ff" />
            </linearGradient>
            <linearGradient id="aiShellGrad" x1="20" y1="22" x2="100" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#f8fafc" />
              <stop offset="65%" stop-color="#cbd5e1" />
              <stop offset="100%" stop-color="#94a3b8" />
            </linearGradient>
          </defs>

          
          <ellipse cx="60" cy="64" rx="52" ry="15" stroke="url(#aiAccentGrad)" strokeOpacity="0.55" strokeWidth="1.6" strokeDasharray="5 5" transform="rotate(-12 60 64)" />

          
          <ellipse cx="60" cy="125" rx="37" ry="4" fill="#52eaff" opacity=".22"/>
          {[38,68].map(x=><g key={x}><rect x={x} y="91" width="14" height="26" rx="7" fill="url(#aiShellGrad)"/><rect x={x-5} y="111" width="24" height="12" rx="6" fill="url(#aiAccentGrad)"/></g>)}
          <g id="ai-head" style={{transformOrigin:"60px 60px"}}>
            <line x1="60" y1="26" x2="60" y2="11" stroke="#cbd5e1" strokeWidth="3" strokeLinecap="round" />
            <circle cx="60" cy="10" r="5.5" fill="url(#aiAccentGrad)" />
            
            <rect x="13" y="46" width="9" height="26" rx="4.5" fill="url(#aiAccentGrad)" />
            <rect x="98" y="46" width="9" height="26" rx="4.5" fill="url(#aiAccentGrad)" />
            
            <rect x="20" y="25" width="80" height="62" rx="26" fill="url(#aiShellGrad)" />
            <path d="M36 33 Q60 27 84 33" stroke="#ffffff" strokeOpacity="0.65" strokeWidth="2.6" strokeLinecap="round" fill="none" />
            
            <rect x="29" y="37" width="62" height="36" rx="16" fill="#090c18" stroke="url(#aiAccentGrad)" strokeWidth="1.6" />
            
            <g id="ai-face">
              <ellipse className="robo-eye" cx="46" cy="54" rx={emotion==="wow"?8.5:emotion==="scared"?8:emotion==="watch"?6.5:6.2} ry={emotion==="wow"||emotion==="scared"?10:emotion==="watch"?6.5:7.4} fill={emotion==="scared"?"#fbbf24":"#52eaff"} />
              <ellipse className="robo-eye" cx="74" cy="54" rx={emotion==="wow"?8.5:emotion==="scared"?8:emotion==="watch"?6.5:6.2} ry={emotion==="wow"||emotion==="scared"?10:emotion==="watch"?6.5:7.4} fill={emotion==="scared"?"#fb923c":"#af86ff"} />
              <circle cx="48" cy="51.5" r="2" fill="#ffffff" opacity="0.9" />
              <circle cx="76" cy="51.5" r="2" fill="#ffffff" opacity="0.9" />
              <ellipse cx="37" cy="60.5" rx="3.2" ry="1.8" fill="#f472b6" opacity="0.55" />
              <ellipse cx="83" cy="60.5" rx="3.2" ry="1.8" fill="#f472b6" opacity="0.55" />
              {emotion==="wow"?<ellipse cx="60" cy="65" rx="4" ry="5" fill="#ffffff"/>:emotion==="scared"?<>
                <path d="M53 67 Q60 60 67 67" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" fill="none"/>
                <path d="M39 45 L50 47 M70 47 L81 45" stroke="#fff" strokeWidth="1.8" strokeLinecap="round"/>
              </>:<path d={emotion==="watch"?"M55 64 Q60 66 65 64":"M54 62.5 Q60 66.5 66 62.5"} stroke="#ffffff" strokeWidth="2.1" strokeLinecap="round" fill="none"/>}
            </g>
            
            <rect x="40" y="89" width="40" height="9" rx="4.5" fill="url(#aiShellGrad)" />
            <circle cx="51" cy="93.5" r="2" fill="#52eaff" />
            <circle cx="60" cy="93.5" r="2" fill="#ffffff" />
            <circle cx="69" cy="93.5" r="2" fill="#af86ff" />
          </g>
        </svg>
 </button>
}
