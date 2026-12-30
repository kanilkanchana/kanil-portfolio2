"use client";
import {CvManager} from "./cv-manager";
import "./studio.css";
import dynamic from "next/dynamic";
import {LokiTitle} from "@/components/portfolio/loki-title";
import {StudioPreview,SectionPreview} from "./studio-preview";
const Analytics=dynamic(()=>import("./analytics").then(m=>m.Analytics),{loading:()=> <p>Loading analytics…</p>});
const icons=["M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z","M2 12h5l3-8 4 16 3-8h5","M2 6h8l2 2h10v12H2z","M4 20L14 10a5 5 0 0 1 6-6l-4 4 2 2 4-4a5 5 0 0 1-6 6L6 22z","M3 7h18v14H3z M8 7V3h8v4 M3 12h18","M2 9l10-6 10 6z M5 11v8m7-8v8m7-8v8M2 21h20","M12 3a7 7 0 1 0 .1 0M9 17l-1 5 4-2 4 2-1-5","M3 4h18v13H9l-6 4z","M3 3h18v18H3z M3 18l6-7 4 4 3-3 5 5","M3 3v18h18M7 17v-5m5 5V6m5 11V9"];
import {PRESETS} from "@/lib/cosmic";
import {DisplayOrder} from "./display-order";
import { uploadImage } from './upload-images';
import { uploadCertificatePhoto } from './upload-certificate-photo';
import { gallery, withImages } from '@/lib/project-display';
const EducationLogos = dynamic(() => import("./education-logos").then(m=>m.EducationLogos));

const ProjectList = dynamic(() => import("./project-list").then(m=>m.ProjectList), {
 loading: () => <div role="status" className="animate-pulse py-6">Opening projects…</div>
});
import {useState, useTransition, type ReactNode} from 'react';
import {type CmsData} from '@/lib/portfolio-cms';
import {savePortfolio,uploadPortfolioAsset} from '@/app/admin/content/actions';
import { signOut } from '@/app/admin/login/actions';

type Tab='Hero & Animation'|'Skills'|'Projects'|'Services'|'Experience & Education'|'Institutions'|'Certificates'|'About & Contact'|'Media'|'Analytics';
const TABS:Tab[]=['Hero & Animation','Skills','Projects','Services','Experience & Education','Institutions','Certificates','About & Contact','Media','Analytics'];
const freshId=()=>Math.random().toString(36).slice(2,10);
const Field=({label,children}:{label:string;children:ReactNode})=><label className="flex flex-col gap-1.5 text-sm text-slate-300"><span>{label}</span>{children}</label>;
const inp='w-full rounded-xl border border-white/15 bg-slate-950/70 px-3 py-2.5 text-white outline-none focus:border-cyan-400';
const btn='rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10';
export const Editor=({initial,email}:{initial:CmsData;email:string})=>{
 const [area,setArea]=useState<"heroScene"|"aboutScene">("heroScene");
 const [d,setD]=useState<CmsData>(initial); const [tab,setTab]=useState<Tab>('Hero & Animation');
 const [transitionPending,start]=useTransition(); const [status,setStatus]=useState(''); const [asset,setAsset]=useState('');
 const patch=(partial:Partial<CmsData>)=>setD(old=>({...old,...partial}));
 const field=(key:keyof Pick<CmsData,'name'|'role'|'prefix'|'subtitle'|'availability'|'about'>,title:string)=>
 <Field label={title}><input className={inp} value={d[key]} onChange={e=>patch({[key]:e.target.value})}/></Field>;
 const [busy,setBusy]=useState(false);
 const pending=transitionPending || busy;
 const [reports,setReports]=useState<Record<number,string[]>>({});
 const [certificateReports,setCertificateReports]=useState<Record<string,{message:string;error:boolean}>>({});
 const [saved,setSaved]=useState(initial);
 const save=()=>{
   if(busy || pending)return;
   if(d.institutions.some(e=>!e.hidden && !e.job.trim())){setStatus('Enter the institution name or hide the empty card before saving.');return;}
   setStatus('Saving…');
   start(async()=>{
     try{
       const result=await savePortfolio(d);
       if(!result.ok){setStatus('Save failed: '+result.error);return;}
       setSaved(d);
       setStatus('✓ Changes saved to the portfolio.');
     }catch{setStatus('Save failed. Check your connection and try again.');}
   });
 };
 const uploadProject = async(id:number, files:File[]) => {
   if(!files.length || busy || pending)return;
   setBusy(true);
   setStatus('Uploading images…');
   const messages=files.map(f=>'Waiting · '+f.name);
   const report=(i:number,s:string)=>{
     messages[i]=s;
     setReports(old=>({...old,[id]:[...messages]}));
   };
   let success=0;
   try {
     for(const [i,file] of files.entries()){
       report(i,'Uploading '+(i+1)+' of '+files.length+' · '+file.name);
       try{
         const url=await uploadImage(file);
         setD(old=>({...old,projects:old.projects.map(p=>p.id===id ?
           {...p,...withImages([...gallery(p),{url}])}:p)}));
         success++;
         report(i,'✓ Upload successful · '+file.name);
       }catch(err){
         report(i,'⚠ '+file.name+' · '+(err instanceof Error ? err.message : 'Upload failed'));
       }
     }
   }finally{
     setStatus(success+' of '+files.length+' uploaded. '+(success?'Click Save changes to publish.':'Check the image errors below.'));
     setBusy(false);
   }
 };
 const uploadCertificate=async(file:File|null,id:string)=>{
   if(!file || pending || busy)return;
   const report=(message:string,error=false)=>{
     setCertificateReports(old=>({...old,[id]:{message,error}}));
     setStatus(message);
   };
   setBusy(true);
   try{
     const url=await uploadCertificatePhoto(file,report);
     setD(prev=>({...prev,certificates:prev.certificates.map(c=>c.id===id?{...c,imageUrl:url}:c)}));
     report('✓ Photo uploaded. Click Save changes to publish this certificate.');
   }catch(error){
     report('Upload failed: '+(error instanceof Error?error.message:'Unknown upload error'),true);
   }finally{setBusy(false);}
 };
 const upload=(file:File|null)=>{if(!file)return; start(async()=>{setStatus('Uploading…');const f=new FormData();f.set('file',file);try{const r=await uploadPortfolioAsset(f);if(r.ok){setAsset(r.url||'');setStatus('Uploaded ✓ — copy the URL to the relevant field.');}else setStatus(`Upload failed: ${r.error}`);}catch{setStatus('Upload failed');}})};
 return <div className="studio min-h-screen text-white">
 <header className="sticky top-0 z-30 border-b border-white/10 bg-[#071426]/95 backdrop-blur-xl"><div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4 px-5 py-4"><div className="flex items-center gap-3"><img src="/favicon.ico" width="40" height="40" alt=""/><div><p className="text-[11px] uppercase tracking-[.3em] text-cyan-400">Kanil Studio / CMS</p><h1 className="text-2xl font-bold">Portfolio Admin</h1><p className="text-xs text-slate-400">Signed in as {email}</p></div></div><div className="flex flex-wrap items-center gap-3"><a href="/" target="_blank" rel="noreferrer" className={btn}>View Website ↗</a><a href="/admin" className={btn}>Contact Messages</a><button onClick={save} disabled={pending} className="rounded-xl bg-cyan-400 px-5 py-2.5 font-semibold text-slate-950 disabled:opacity-50">{pending?'Working…':'Save changes'}</button><form action={signOut}><button className={btn}>Sign out</button></form></div></div>{status&&<div role="status" className="bg-slate-900 px-5 py-2 text-center text-xs text-cyan-100">{status}</div>}</header>
 <div className="mx-auto max-w-7xl grid gap-6 px-5 py-7 lg:grid-cols-[230px_minmax(0,1fr)]"><nav className="flex flex-wrap content-start gap-2 lg:flex-col">{TABS.map((t,i)=><button style={t==="Analytics"?{order:-1}:undefined} aria-current={tab===t} key={t} onClick={()=>setTab(t)} className={`rounded-xl px-4 py-3 text-left text-sm transition ${tab===t?'bg-cyan-400 text-[#071426] font-semibold':'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'}`}><svg aria-hidden width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"><path d={icons[i]}/></svg>{t}</button>)}<a href="/admin" className="rounded-xl border border-cyan-400/30 bg-cyan-300/10 px-4 py-3 text-sm font-semibold text-cyan-200 hover:bg-cyan-300/20">✉ Contact Messages ↗</a></nav><main className="min-w-0 rounded-2xl border border-white/10 bg-white/[.035] p-5 md:p-8"><h2 className="mb-6 text-2xl font-semibold">{tab}</h2>
 <p className="mb-4 text-xs text-slate-400">CMS　/　{tab}</p>
 {tab==="Analytics"&&<Analytics projects={saved.projects}/>}
 {tab!=="Analytics"&&tab!=="Hero & Animation"&&<SectionPreview tab={tab} d={d}/>}
 {tab==='Hero & Animation'&&<div className="hero-controls space-y-4">
 <StudioPreview d={d} area={area} select={setArea}/>
 <fieldset className="grid gap-4 rounded-2xl border border-cyan-200/20 bg-slate-950/50 p-5 sm:grid-cols-2">
 <legend className="px-2 font-semibold text-cyan-200">Backgrounds & robots</legend>
 {(["heroScene","aboutScene"] as const).map(k=><label className="studio-scene" key={k}>
 <span><i style={{background:PRESETS.find(p=>p.id===d.animation[k])?.color??"#90dafe"}}/>{k==="heroScene"?"Hero":"About"} background</span>
 <select onFocus={()=>setArea(k)} className="block w-full rounded-xl bg-slate-900 p-3" value={d.animation[k]} onChange={e=>{setArea(k);patch({animation:{...d.animation,[k]:e.target.value}})}}>
 <option value="original">{k==="heroScene"?"Original mountains":"Original aurora"}</option>
 {PRESETS.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>)}
 {(["sphere","walker","companion","planets"] as const).map((k,i)=><label className="flex items-center gap-3" key={k}><input type="checkbox" checked={d.animation[k]} onChange={e=>{if(k!=="planets")setArea(k==="companion"?"aboutScene":"heroScene");patch({animation:{...d.animation,[k]:e.target.checked}})}}/>{["Large 3D sphere","Scroll-walking robot","About robot under stats","Planets in cosmic backgrounds"][i]}</label>)}
 <div className="rounded-2xl border border-cyan-400/20 bg-cyan-400/[0.05] p-4 sm:col-span-2">
   <div className="mb-2 flex items-center justify-between gap-3">
     <label htmlFor="war-overlay" className="text-sm font-semibold text-cyan-100">Robo War overlay opacity</label>
     <output htmlFor="war-overlay" className="rounded-lg bg-cyan-400/10 px-2.5 py-1 font-mono text-sm text-cyan-200">{d.animation.warOverlay??65}%</output>
   </div>
   <input
     id="war-overlay"
     type="range"
     min={0}
     max={100}
     step={5}
     value={d.animation.warOverlay??65}
     onChange={e=>{
       const value=Number(e.target.value);
       if(d.animation[area]!=="robo-war"){
         if(d.animation.aboutScene==="robo-war")setArea("aboutScene");
         else if(d.animation.heroScene==="robo-war")setArea("heroScene");
       }
       patch({animation:{...d.animation,warOverlay:value}});
     }}
     className="w-full cursor-pointer accent-cyan-400"
   />
   <div className="mt-1 flex justify-between text-xs text-slate-400"><span>0% · Behind cards</span><span>100% · Full overlay</span></div>
   <p className="mt-3 text-xs leading-relaxed text-slate-400">Controls robots, humans and laser effects above the content, without covering the page with a dark layer. Applies to Robo vs Human War in Hero and About. Preview the strength before saving.</p>
 </div>
 <div className="studio-fields grid gap-3 sm:col-span-2 sm:grid-cols-2">
    {field('name','Display name')}
    <Field label="Profile photo URL (or upload under Media)"><input className={inp} value={d.photoUrl} onChange={e=>patch({photoUrl:e.target.value})}/></Field>
    {field('role','Main job title')}
    {field('prefix','Connecting word (building)')}
    {field('subtitle','Hero subtitle')}
    {field('availability','Availability badge')}
  </div></fieldset>

  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-300/5 p-5">
    <h3 className="mb-2 text-lg font-semibold">Direct word morph sequence</h3>
    <p className="mb-4 text-sm text-slate-400">Edit the words in display order. Preview your changes before publishing.</p>
    <div className="space-y-2">{d.heroWords.map((w,i)=><div key={i} className="flex items-center gap-2"><span className="text-xs text-slate-400">{String(i+1).padStart(2,"0")}</span><input className={inp} value={w} onChange={e=>patch({heroWords:d.heroWords.map((v,j)=>j===i?e.target.value:v)})}/><button className={btn} onClick={()=>{if(i===0)return;const a=[...d.heroWords];[a[i-1],a[i]]=[a[i],a[i-1]];patch({heroWords:a})}}>↑</button><button className={btn} disabled={i===d.heroWords.length-1} onClick={()=>{const a=[...d.heroWords];[a[i],a[i+1]]=[a[i+1],a[i]];patch({heroWords:a})}}>↓</button><button className={btn} onClick={()=>patch({heroWords:d.heroWords.filter((_,j)=>j!==i)})}>✕</button></div>)}</div>
    <button className={`${btn} mt-3 w-full border-dashed`} onClick={()=>patch({heroWords:[...d.heroWords,'New Word']})}>+ Add word</button>
  </div>

  <div className="rounded-2xl border border-violet-400/20 bg-violet-300/5 p-5">
    <h3 className="mb-2 text-lg font-semibold">Meteor word labels</h3>
    <div className="studio-meteors" aria-hidden>{d.meteorWords.slice(0,6).map((word,i)=><span key={i} style={{animationDelay:(-i*.83)+"s"}}>{word}</span>)}</div>
    <p className="mb-4 text-sm text-slate-400">Every visible meteor uses one word from this list. Add as many technology labels as you want; the list repeats automatically across the meteor field.</p>
    <div className="grid gap-2 md:grid-cols-2">
      {d.meteorWords.map((word,i)=><div key={i} className="flex gap-2">
        <input className={inp} value={word} onChange={e=>patch({meteorWords:d.meteorWords.map((v,j)=>j===i?e.target.value:v)})}/>
        <button className={btn} onClick={()=>patch({meteorWords:d.meteorWords.filter((_,j)=>j!==i)})}>✕</button>
      </div>)}
    </div>
    <button className={`${btn} mt-3`} onClick={()=>patch({meteorWords:[...d.meteorWords,'New Tech']})}>+ Add meteor word</button>
  </div>

  <div className="grid gap-4 md:grid-cols-2">
    <div className="md:col-span-2"><h3 className="mb-3 font-semibold">Motion preview</h3><div className="motion-sample">
      <div><small>HERO WORDS</small><div className="text-2xl text-cyan-200"><LokiTitle livePreview {...d.animation} autoFit={d.animation.heroAutoFit} words={d.heroWords}/></div></div>
      <div><small>PROFILE NAME</small><div className="text-xl"><LokiTitle livePreview words={[d.name]} enabled={d.animation.nameEnabled} rhythm={d.animation.nameRhythm} fontWeight={d.animation.fontWeight} wordCycle={false} fontLoop={d.animation.nameFontLoop}/></div></div>
    <div className="motion-readout" aria-live="polite">
       <span>Morph <b>{d.animation.duration}s</b></span>
       <span>Hold <b>{d.animation.holdDuration}s</b></span>
       <span>Shuffle <b>{d.animation.rhythm}ms</b></span>
       <span>Weight <b>{d.animation.fontWeight}</b></span>
       <span>Name <b>{d.animation.nameRhythm}ms</b></span>
    </div>
    {(!d.animation.enabled || !d.animation.wordCycle || d.heroWords.filter(w=>w.trim()).length<2) &&
      <p className="text-xs text-amber-200">To preview word timing, enable hero morph and auto-change with at least two words.</p>}
    {(!d.animation.nameEnabled || !d.animation.nameFontLoop) && <p className="text-xs text-amber-200">Turn on both name animation switches to preview name speed.</p>}
    {!d.animation.fontLoop && <p className="text-xs text-amber-200">Enable font shuffle to preview shuffle rhythm.</p>}
    </div></div>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.enabled} onChange={e=>{setArea("heroScene");patch({animation:{...d.animation,enabled:e.target.checked}})}}/> Enable hero morph effect</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.heroAutoFit} onChange={e=>patch({animation:{...d.animation,heroAutoFit:e.target.checked}})}/> Auto-fit long hero words inside the text column</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.wordCycle} onChange={e=>patch({animation:{...d.animation,wordCycle:e.target.checked}})}/> Auto-change words</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.fontLoop} onChange={e=>patch({animation:{...d.animation,fontLoop:e.target.checked}})}/> Shuffle font styles while morphing</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.letterMorph} onChange={e=>patch({animation:{...d.animation,letterMorph:e.target.checked}})}/> Lock letters left-to-right</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.nameEnabled} onChange={e=>patch({animation:{...d.animation,nameEnabled:e.target.checked}})}/> Enable separate Kanil Kanchana animation</label>
    <label className="flex items-center gap-3"><input type="checkbox" checked={d.animation.nameFontLoop} onChange={e=>patch({animation:{...d.animation,nameFontLoop:e.target.checked}})}/> Keep name letters changing fonts</label>

    <SpeedControl label="Morph duration" hint="How long the current word takes to become the next word" value={d.animation.duration} min={2} max={12} step={0.5} unit="s" onChange={v=>patch({animation:{...d.animation,duration:v}})} />
    <SpeedControl label="Resolved word hold time" hint="How long the completed word stays readable before the next morph" value={d.animation.holdDuration} min={0.5} max={8} step={0.5} unit="s" onChange={v=>patch({animation:{...d.animation,holdDuration:v}})} />
    <SpeedControl label="Shuffle rhythm" hint="Font shuffle speed during each letter morph" value={d.animation.rhythm} min={90} max={500} step={10} unit="ms" onChange={v=>patch({animation:{...d.animation,rhythm:v}})} />
    <SpeedControl label="Hero font weight" hint="Thickness of the large morphing word" value={d.animation.fontWeight} min={200} max={800} step={50} unit="" minLabel="Thin" maxLabel="Bold" onChange={v=>patch({animation:{...d.animation,fontWeight:v}})} />
    <SpeedControl label="Name font change speed" hint="Independent speed for Kanil Kanchana below your photo" value={d.animation.nameRhythm} min={260} max={1800} step={20} unit="ms" onChange={v=>patch({animation:{...d.animation,nameRhythm:v}})} />
  </div>
  <p className="text-sm text-slate-400">The name animation is separate. Turning hero morph OFF leaves the first word as plain text. Your role, “building” line and subtitle keep their original style.</p>
</div>}
 {tab==='Skills'&&<><p className="mb-5 text-slate-400">Add, rename, or remove each skill displayed in the scrolling skill strip.</p><div className="grid gap-3 md:grid-cols-2">{d.skills.map((s,i)=><div key={i} className="flex gap-2"><input className={inp} value={s} onChange={e=>patch({skills:d.skills.map((v,j)=>i===j?e.target.value:v)})}/><button className={btn} onClick={()=>patch({skills:d.skills.filter((_,j)=>j!==i)})}>✕</button></div>)}</div><button className={`${btn} mt-5`} onClick={()=>patch({skills:[...d.skills,'New Skill']})}>+ Add Skill</button></>}
 {tab==='Projects'&&<>
   <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-300/20 bg-cyan-300/5 p-4">
     <div><h3 className="font-semibold">Website project layout</h3>
       <p className="mt-1 text-sm text-slate-400">{d.projectsV2 ? 'V2 · Auto showcase · 8s minimum' : 'V1 · Slides with Skip Projects'}</p>
     </div>
     <button type="button" role="switch" aria-label="Use V2 automatic showcase" aria-checked={!!d.projectsV2} disabled={pending}
       onClick={()=>patch({projectsV2:!d.projectsV2})}
       className="flex items-center gap-3 rounded-full border border-white/15 bg-slate-950 px-4 py-2 text-sm font-semibold">
       V2 {d.projectsV2 ? 'On' : 'Off'}
       <span className={d.projectsV2 ? 'w-10 rounded-full bg-cyan-400 p-1' : 'w-10 rounded-full bg-slate-600 p-1'}>
         <span className={'block size-4 rounded-full bg-white transition-transform '+(d.projectsV2?'translate-x-4':'')} />
       </span>
     </button>
   </div><p role="status" className="mb-3 text-sm text-cyan-200">{status}</p><ProjectList reports={reports} status={status} save={save} projects={d.projects} change={projects=>{patch({projects});setStatus('Unsaved changes · Save changes to publish.')}} pending={pending} upload={uploadProject}/></>}
 {tab==='Services'&&<><div className="space-y-4">{d.services.map((s,i)=><section key={s.id} className="rounded-2xl border border-white/10 bg-white/5 p-5"><div className="flex justify-between"><b>Specialty {i+1}</b><button className="text-rose-300" onClick={()=>patch({services:d.services.filter((_,j)=>j!==i)})}>Remove</button></div>{(['title','description','icon'] as const).map(k=><Field key={k} label={k}><input className={inp} value={s[k]} onChange={e=>patch({services:d.services.map((v,j)=>j===i?{...v,[k]:e.target.value}:v)})}/></Field>)}<Field label="Bullets (one per line)"><textarea className={inp} value={s.bullets.join('\n')} onChange={e=>patch({services:d.services.map((v,j)=>j===i?{...v,bullets:e.target.value.split('\n')}:v)})}/></Field></section>)}</div><button className={`${btn} mt-5`} onClick={()=>patch({services:[...d.services,{id:Date.now(),title:'New Specialty',description:'',icon:'/assets/logos/javascript.svg',bullets:[]}]})}>+ Add Specialty</button></>}
  {tab==='Institutions'&&<>
   <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
     <p className="text-sm text-slate-300">Schools, training centres and university programmes</p>
     <button className={btn} disabled={pending} onClick={()=>patch({institutions:[{title:"",job:"",date:"",contents:[],hidden:false},...d.institutions]})}>+ Add institution</button>
   </div>
   <div className="space-y-5">{d.institutions.map((e,i)=>{
     const update=(fields:Partial<typeof e>)=>setD(old=>({...old,institutions:old.institutions.map((v,j)=>i===j?{...v,...fields}:v)}));
     return <section key={i} className="rounded-2xl border border-white/10 bg-white/5 p-5">
       <div className="mb-4 flex flex-wrap items-center gap-3">
         <h3 className="mr-auto font-semibold">{e.job||"New institution"}</h3>
         <span className={e.hidden?"text-amber-200":"text-emerald-200"}>{e.hidden?"Hidden":"Visible"}</span>
         <button className={btn} disabled={pending || (!!e.hidden && !e.job.trim())} onClick={()=>update({hidden:!e.hidden})}>{e.hidden?"Show":"Hide"}</button>
         <button disabled={pending} className="text-rose-300" onClick={()=>{if(confirm("Remove this institution card? Save changes to publish."))patch({institutions:d.institutions.filter((_,j)=>i!==j)})}}>Remove</button>
       </div>
<DisplayOrder items={d.institutions} index={i} disabled={pending} change={items=>{patch({institutions:items});setStatus("Order updated · Save changes to publish.")}}/>       {e.hidden && <p className="mb-3 text-xs text-amber-200">Hidden from the website. Choose Show and save to publish.</p>}
       <div className="grid gap-3 md:grid-cols-2">
         <Field label="Institution name"><input className={inp} value={e.job} onChange={ev=>update({job:ev.target.value})}/></Field>
         <Field label="Course / qualification or dates"><input className={inp} value={e.title} onChange={ev=>update({title:ev.target.value})}/></Field>
         <Field label="Label (e.g. Current studies)"><input className={inp} value={e.date} onChange={ev=>update({date:ev.target.value})}/></Field>
         <Field label="Location"><input className={inp} value={e.location??""} onChange={ev=>update({location:ev.target.value})}/></Field>
       </div>
       <EducationLogos item={e} busy={pending} setBusy={setBusy} change={update}/>
       <div className="mb-4 flex flex-wrap items-center gap-3"><button className={btn} disabled={pending} onClick={save}>Save changes</button><span role="status" className="text-sm text-cyan-200">{status}</span></div>
       <Field label="Details (one per line)"><textarea rows={3} className={inp} value={e.contents.join("\n")} onChange={ev=>update({contents:ev.target.value.split("\n")})}/></Field>
     </section>
   })}</div>
 </>}
 {tab==='Experience & Education'&&<><p className="mb-5 text-slate-400">Edit your education and experience timeline.</p><div className="space-y-4">{d.experiences.map((e,i)=><section key={i} className="rounded-2xl border border-white/10 bg-white/5 p-5"><div className="flex justify-between"><h3>Timeline entry {i+1}</h3><button className={btn} onClick={()=>patch({experiences:d.experiences.map((v,j)=>j===i?{...v,hidden:!v.hidden}:v)})}>{e.hidden?"Show":"Hide"}</button><button disabled={pending} className="text-rose-300" onClick={()=>patch({experiences:d.experiences.filter((_,j)=>j!==i)})}>Remove</button></div><DisplayOrder items={d.experiences} index={i} disabled={pending} change={items=>{patch({experiences:items});setStatus("Order updated · Save changes to publish.")}}/><div className="grid gap-3 md:grid-cols-2">{(['title','job','date'] as const).map(k=><Field key={k} label={k}><input className={inp} value={e[k]} onChange={ev=>patch({experiences:d.experiences.map((v,j)=>j===i?{...v,[k]:ev.target.value}:v)})}/></Field>)}</div><EducationLogos item={e} busy={pending} setBusy={setBusy} change={fields=>setD(old=>({...old,experiences:old.experiences.map((entry,j)=>j===i?{...entry,...fields}:entry)}))}/><Field label="Details (one per line)"><textarea rows={3} className={inp} value={e.contents.join('\n')} onChange={ev=>patch({experiences:d.experiences.map((v,j)=>j===i?{...v,contents:ev.target.value.split('\n')}:v)})}/></Field></section>)}</div><button className={`${btn} mt-5`} onClick={()=>patch({experiences:[...d.experiences,{title:'New experience',job:'',date:'',contents:[]}]})}>+ Add timeline entry</button></>}
 {tab==='Certificates'&&<><p className="mb-5 text-slate-400">Upload a certificate photo directly here (JPG, PNG or WebP, up to 30 MB). Large photos are resized before upload. Add a separate credential link if available, then click Save changes.</p><div className="space-y-4">{d.certificates.map((c,i)=><section key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-5"><div className="flex justify-between"><b>Certificate {i+1}</b><button className="text-rose-300" onClick={()=>patch({certificates:d.certificates.filter((_,j)=>j!==i)})}>Remove</button></div><div className="grid gap-3 md:grid-cols-2">{(['title','issuer','year','url'] as const).map(k=><Field key={k} label={k}><input className={inp} value={c[k]} onChange={e=>patch({certificates:d.certificates.map((v,j)=>j===i?{...v,[k]:e.target.value}:v)})}/></Field>)}</div><Field label="Description"><textarea className={inp} value={c.description} onChange={e=>patch({certificates:d.certificates.map((v,j)=>j===i?{...v,description:e.target.value}:v)})}/></Field><div className="mt-4 grid gap-4 md:grid-cols-2"><Field label="Certificate photo URL"><input className={inp} value={c.imageUrl||''} placeholder="Upload a photo or paste an image URL" onChange={e=>patch({certificates:d.certificates.map((v,j)=>j===i?{...v,imageUrl:e.target.value}:v)})}/></Field><Field label="Upload photo (JPG, PNG, WebP · up to 30 MB)"><input className="rounded-lg border border-dashed border-cyan-400/30 p-3 text-xs" type="file" disabled={pending} accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={e=>{const file=e.currentTarget.files?.[0]||null;e.currentTarget.value="";void uploadCertificate(file,c.id);}}/></Field></div>{certificateReports[c.id]&&<p role="status" className={`mt-3 rounded-lg border p-3 text-sm ${certificateReports[c.id].error?"border-rose-400/30 bg-rose-500/10 text-rose-200":"border-cyan-400/25 bg-cyan-500/10 text-cyan-100"}`}>{certificateReports[c.id].message}</p>}{c.imageUrl&&<img src={c.imageUrl} alt={`Preview of ${c.title}`} className="mt-4 h-44 w-full rounded-xl border border-white/10 bg-black/20 object-contain" />}</section>)}</div><button className={`${btn} mt-5`} onClick={()=>patch({certificates:[...d.certificates,{id:freshId(),title:'New Certificate',issuer:'',year:'',url:'',imageUrl:'',description:''}]})}>+ Add Certificate</button></>}
 {tab==='About & Contact'&&<div className="space-y-6">
  <Field label="About biography"><textarea rows={5} className={inp} value={d.about} onChange={e=>patch({about:e.target.value})}/></Field>
  <Field label="Legacy public email (kept for compatibility)"><input className={inp} type="email" value={d.email} onChange={e=>patch({email:e.target.value})}/></Field>

  <div className="rounded-2xl border border-cyan-400/20 bg-cyan-300/5 p-5">
    <div className="mb-4"><h3 className="text-lg font-semibold">Contact Me icons & details</h3><p className="mt-1 text-sm text-slate-400">These appear in the public Contact section. Add Email, Phone, GitHub, LinkedIn, WhatsApp, Website or any other link. Disable an item to hide it without deleting it.</p></div>
    <div className="space-y-4">{d.contactMethods.map((m,i)=><section key={m.id} className="rounded-xl border border-white/10 bg-slate-950/40 p-4">
      <div className="mb-3 flex items-center justify-between gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={m.enabled} onChange={e=>patch({contactMethods:d.contactMethods.map((v,j)=>j===i?{...v,enabled:e.target.checked}:v)})}/> Show on website</label><button className="text-sm text-rose-300" onClick={()=>patch({contactMethods:d.contactMethods.filter((_,j)=>j!==i)})}>Remove</button></div>
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Icon type"><select className={inp} value={m.type} onChange={e=>patch({contactMethods:d.contactMethods.map((v,j)=>j===i?{...v,type:e.target.value as CmsData['contactMethods'][number]['type']}:v)})}>{['email','phone','github','linkedin','whatsapp','website','other'].map(type=><option key={type} value={type}>{type}</option>)}</select></Field>
        <Field label="Label"><input className={inp} value={m.label} onChange={e=>patch({contactMethods:d.contactMethods.map((v,j)=>j===i?{...v,label:e.target.value}:v)})}/></Field>
        <Field label="Displayed value"><input className={inp} placeholder="Email, phone number or username" value={m.value} onChange={e=>patch({contactMethods:d.contactMethods.map((v,j)=>j===i?{...v,value:e.target.value}:v)})}/></Field>
        <Field label="Link / URL (optional for email & phone)"><input className={inp} placeholder="https://... or leave blank for email/phone" value={m.href} onChange={e=>patch({contactMethods:d.contactMethods.map((v,j)=>j===i?{...v,href:e.target.value}:v)})}/></Field>
      </div>
    </section>)}</div>
    <button className={`${btn} mt-4`} onClick={()=>patch({contactMethods:[...d.contactMethods,{id:freshId(),type:'other',label:'New contact',value:'',href:'',enabled:true}]})}>+ Add contact item</button>
  </div>

  <div className="rounded-2xl border border-white/10 bg-white/[.03] p-5"><h3 className="mb-3 text-lg font-semibold">Footer / other links</h3>{d.socials.map((s,i)=><div key={i} className="mb-2 grid gap-2 md:grid-cols-[1fr_2fr_auto]"><input className={inp} value={s.label} onChange={e=>patch({socials:d.socials.map((v,j)=>i===j?{...v,label:e.target.value}:v)})}/><input className={inp} value={s.url} onChange={e=>patch({socials:d.socials.map((v,j)=>i===j?{...v,url:e.target.value}:v)})}/><button className={btn} onClick={()=>patch({socials:d.socials.filter((_,j)=>j!==i)})}>Remove</button></div>)}<button className={btn} onClick={()=>patch({socials:[...d.socials,{label:'New link',url:'https://'}]})}>+ Add link</button></div>
</div>}
 {tab==='Media'&&<div className="space-y-5"><CvManager cv={d.cv} saved={saved.cv} pending={pending} busy={setBusy} report={setStatus} change={cv=>patch({cv})}/><p className="text-slate-300">Upload an image or certificate PDF (up to 5 MB). The Supabase <code>portfolio-media</code> bucket must be configured first. Your current portrait stays untouched.</p><input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={e=>upload(e.target.files?.[0]||null)} className="block w-full rounded-xl border border-dashed border-cyan-300/30 p-6"/>{asset&&<div className="break-all rounded-xl bg-cyan-300/10 p-4"><p className="mb-2 text-sm">Uploaded URL — paste into a project image or certificate URL field:</p><input className={inp} value={asset} readOnly onFocus={e=>e.target.select()}/></div>}</div>}
 {tab!=="Analytics"&&<div role="status" aria-live="polite" className="mt-8 text-sm text-cyan-200">{status||'Changes are only published after clicking Save changes.'}</div>}
 {tab!=="Analytics"&&<div className="mt-6 flex gap-3"><button disabled={pending} onClick={save} className="rounded-xl bg-cyan-400 px-6 py-3 font-semibold text-slate-950">Save changes</button><button disabled={pending} className={btn} onClick={()=>{if(confirm('Discard unsaved edits?')){setD(saved);setReports({});setCertificateReports({});setStatus('Unsaved changes discarded.')}}}>Discard edits</button></div>}
 </main></div></div>;
};

function SpeedControl({label,hint,value,min,max,step,unit,onChange,minLabel="Fast",maxLabel="Slow"}:{label:string;hint:string;value:number;min:number;max:number;step:number;unit:string;onChange:(v:number)=>void;minLabel?:string;maxLabel?:string}) {
 const update=(v:number)=>{if(Number.isFinite(v))onChange(Math.min(max,Math.max(min,Math.round(v/step)*step)));};
 return <div className="rounded-xl border border-white/10 bg-slate-950/40 p-4 space-y-3">
  <div><label className="block font-semibold text-sm text-slate-100">{label}</label><p className="text-xs text-slate-400 mt-1">{hint}</p></div>
  <div className="flex items-center gap-3"><input aria-label={label} className="min-w-0 flex-1 accent-cyan-400" type="range" min={min} max={max} step={step} value={value} onChange={e=>update(Number(e.target.value))}/><div className="flex items-center gap-1"><input aria-label={`${label} value`} className="w-16 rounded-md border border-white/20 bg-slate-900 px-2 py-1.5 text-right text-white" type="number" min={min} max={max} step={step} value={value} onChange={e=>{if(e.target.value!=='' )update(Number(e.target.value));}}/><span className="text-xs text-slate-300">{unit}</span></div></div>
  <div className="flex justify-between text-[11px] text-slate-400"><span>{minLabel} ({min}{unit})</span><span>{maxLabel} ({max}{unit})</span></div>
 </div>;
}
