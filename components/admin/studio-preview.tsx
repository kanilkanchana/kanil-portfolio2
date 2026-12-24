"use client";
import { CmsProvider } from "@/components/portfolio/cms-context";
import { Companion, CosmicScene, Walker } from "@/components/portfolio/cosmic-scene";
import { LokiTitle } from "@/components/portfolio/loki-title";
import { PRESETS } from "@/lib/cosmic";
import type { CmsData } from "@/lib/portfolio-cms";

type Scene = "heroScene" | "aboutScene";
export function StudioPreview({d,area,select}:{d:CmsData;area:Scene;select:(s:Scene)=>void}){
  const a=d.animation;
  const hero=area==="heroScene";
  const preset=PRESETS.find(p=>p.id===a[area]);
  const hue=preset?.color??(hero?"#75ccff":"#50efcc");
  return <CmsProvider data={d}>
    <section className="studio-preview" style={{background:preset?.bg??"#08172b"}} aria-label="Live preview">
      <CosmicScene area={area}>
        <div className="absolute inset-0 -z-20 bg-cover bg-center" style={{backgroundImage:hero?
          "url(/assets/mountain-1.webp),url(/assets/mountain-2.webp),url(/assets/sky.webp)":
          "radial-gradient(ellipse at 70% 120%,#14b8a6,transparent 70%)"}}/>
      </CosmicScene>
      <div className="absolute inset-0 -z-10" style={{background:"linear-gradient(95deg,#071020f5, #07102088 52%, transparent),radial-gradient(circle at 89% 52%,"+hue+"80,transparent 48%)"}}/>
      <div className="studio-modes">{(["heroScene","aboutScene"] as const).map(key=>
        <button key={key} aria-pressed={key===area} onClick={()=>select(key)}>{key==="heroScene"?"Hero":"About"}</button>)}</div>
      <small style={{color:preset?.id==="arctic"?"white":hue}}>LIVE {hero?"HERO":"ABOUT"} PREVIEW</small>
      <div className="studio-copy">
        {hero?<><strong><LokiTitle livePreview words={[d.name||" "]} enabled={a.nameEnabled} fontWeight={a.fontWeight} rhythm={a.nameRhythm} fontLoop={a.nameFontLoop} wordCycle={false}/></strong>
          <div>{d.role} {d.prefix} <LokiTitle livePreview {...a} autoFit={a.heroAutoFit} words={d.heroWords} className="text-white"/></div>
          <p>{d.subtitle}</p>{d.availability&&<em>{d.availability}</em>}</>:
          <><strong>About {d.name}</strong><p className="line-clamp-3">{d.about}</p>
          <p className="mt-2 text-cyan-200">{d.skills.slice(0,4).join(" · ")}</p></>}
      </div>
      {hero&&a.sphere&&<div className="studio-orb" style={{background:"radial-gradient(circle at 30% 22%,white,"+hue+" 52%,#080b2288)",boxShadow:"0 0 45px "+hue}}/>}
      {!hero&&a.companion&&<div className="studio-bot"><Companion/></div>}
      {a.walker&&<div className="studio-walker"><Walker/></div>}
    </section>
  </CmsProvider>
}
export function SectionPreview({d,tab}:{d:CmsData;tab:string}){
 const items: {label:string;image?:string}[] =
 tab==="Projects"?d.projects.filter(p=>!p.hidden).map(p=>({label:p.title,image:p.image})):
 tab==="Services"?d.services.map(s=>({label:s.title})):
 tab==="Certificates"?d.certificates.map(c=>({label:c.title,image:c.imageUrl})):
 tab==="Skills"?d.skills.map(label=>({label})):
 tab==="About & Contact"?d.contactMethods.filter(m=>m.enabled).map(m=>({label:m.label+" · "+m.value})):
 tab==="Media"?[{label:d.name,image:d.photoUrl}]:
 (tab==="Institutions"?d.institutions:d.experiences).filter(x=>!x.hidden).map(x=>({label:x.job+" · "+x.title,image:x.logoUrl}));
 return <section className="studio-strip"><small>LIVE PREVIEW</small>
 {tab==="About & Contact"&&<p className="line-clamp-3 text-sm">{d.about}</p>}
 <div>{items.map((item,i)=><span key={i}>{item.image&&<img loading="lazy" alt="" src={item.image}/>}{item.label}</span>)}{!items.length&&"No entries yet"}</div></section>
}
