"use client";
import {VisitorList,type Visitor} from "./visitor-list";
import {VisitorBreakdown} from "./visitor-breakdown";
import {useEffect,useState} from "react";
import type {Project} from "@/types/portfolio-types";
type Counts=Record<string,number>|null;
type Report={browsers:Visitor[];excluded:boolean;today:string;daily:Counts;monthly:Counts;countries:Counts;projects:Counts;downloads:number;latency:number};
const card="min-w-0 rounded-2xl border border-white/10 bg-[#122033] p-5";
function Ranking({title,rows,empty}:{title:string;rows:[string,number][];empty:string}){
 const sorted=rows.sort((a,b)=>b[1]-a[1]);
 return <section className={card}><h3 className="mb-5 font-semibold">{title}</h3>
 <div className="max-h-80 space-y-4 overflow-y-auto">{!rows.length&&<p className="text-sm text-slate-400">{empty}</p>}
 {sorted.map(([name,n],i)=><div key={i}><div className="mb-2 flex justify-between gap-3 text-sm"><span>{name}</span><b>{n.toLocaleString()}</b></div>
 <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-300" style={{width:n*100/sorted[0][1]+"%"}}/></div></div>)}</div></section>
}
function country(code:string){
 try{return code==="ZZ"?"Unknown":new Intl.DisplayNames(["en"],{type:"region"}).of(code)||code}catch{return code}
}
export function Analytics({projects}:{projects:Project[]}){
 const [data,set]=useState<Report|null>(null);
 const [health,check]=useState<boolean|null>(null);
 const [refresh,update]=useState(0);
 const [monthly,mode]=useState(false);
 const [error,fail]=useState(false);
 const [busy,loading]=useState(true);
 useEffect(()=>{
   const controller=new AbortController();
   const signal=controller.signal;
   loading(true);fail(false);check(null);
   const get=(url:string)=>fetch(url,{cache:"no-store",signal}).then(r=>{if(!r.ok)throw Error();return r.json()});
   void Promise.allSettled([
     get("/api/admin/analytics").then(r=>{if(!signal.aborted)set(r)}).catch(()=>{if(!signal.aborted)fail(true)}),
     get("/api/portfolio-health").then(r=>{if(!signal.aborted)check(r.ok===true)}).catch(()=>{if(!signal.aborted)check(false)})
   ]).then(()=>{if(!signal.aborted)loading(false)});
   return ()=>controller.abort();
 },[refresh]);
 const series=data?Array.from({length:monthly?12:30},(_,i)=>{
   const dt=new Date(data.today+"T00:00:00Z");
   if(monthly){dt.setUTCDate(1);dt.setUTCMonth(dt.getUTCMonth()-11+i)}
   else dt.setUTCDate(dt.getUTCDate()-29+i);
   const key=dt.toISOString().slice(0,monthly?7:10);
   return {key,n:(monthly?data.monthly:data.daily)?.[key]??0};
 }):[];
 const peak=Math.max(1,...series.map(v=>v.n));
 return <div className="space-y-4">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <div className="flex flex-wrap items-center gap-3"><span className={"size-2.5 rounded-full "+(health===null?"bg-slate-400":health?"bg-emerald-400":"bg-rose-400")}/>
 <strong>Supabase database</strong><span>{health===null?"Checking…":health?"Online":"Read failed"}</span>
 {data&&!error&&<small className="text-slate-400">Analytics query · {data.latency} ms</small>}</div>
 <button className="rounded-lg border border-white/15 px-4 py-2 text-sm" disabled={busy} onClick={()=>update(n=>n+1)}>{busy?"Checking…":"↻ Refresh"}</button></div>
 {error&&<p role="alert" className="text-amber-200">Analytics unavailable. Check your admin session and refresh.{data?" Showing the last successful report.":""}</p>}
 {data&&<>
 <div className="grid gap-3 sm:grid-cols-3">{[
   ["Visitors today",data.daily?.[data.today]??0],["Visitors this month",data.monthly?.[data.today.slice(0,7)]??0],["CV downloads · all time",data.downloads]
 ].map(([label,n])=><div className={card} key={label}><p className="text-sm text-slate-300">{label}</p><strong className="mt-2 block text-3xl text-cyan-200">{n.toLocaleString()}</strong></div>)}</div>
 <VisitorBreakdown ignored={!!data.excluded} reload={()=>update(n=>n+1)} busy={busy||error}/>
 <VisitorList people={data.browsers??[]} country={country} reload={()=>update(n=>n+1)} busy={busy||error}/>
 <section className={card}>
 <div className="mb-5 flex flex-wrap items-center justify-between gap-2"><div><h3 className="font-semibold">Unique visitors</h3><p className="text-xs text-slate-400">{monthly?"12 months":"30 days"} ending {data.today} · Sri Lanka time</p></div>
 <div className="flex gap-1 rounded-xl bg-slate-950/60 p-1">{["Daily","Monthly"].map((label,i)=><button key={label} aria-pressed={monthly===!!i} onClick={()=>mode(!!i)} className="rounded-lg px-3 py-2 text-xs aria-pressed:bg-cyan-300 aria-pressed:text-slate-950">{label}</button>)}</div></div>
 <div className="overflow-x-auto"><div className={"flex h-52 items-end gap-1 border-b border-white/10 "+(monthly?"min-w-[440px]":"min-w-[660px]")}>
 {series.map(({key,n})=><div key={key} title={key+" · "+n} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1 text-[11px]">
 <span className="tabular-nums text-cyan-100">{n||" "}</span><div className={"w-4/5 rounded-t-md "+(n?"bg-cyan-400":"bg-slate-600")} style={{height:n?Math.max(3,150*n/peak):2}}/>
 <span className="py-1 text-slate-300">{monthly?new Date(key+"-01").toLocaleString("en",{month:"short",timeZone:"UTC"}):key.slice(-2)}</span></div>)}</div></div>
 <p className="mt-3 text-xs text-slate-400">One browser per period. Storage resets and different devices can affect totals. No history before tracking began.</p>
 </section>
 <div className="grid gap-4 md:grid-cols-2">
 <Ranking title="Most viewed projects · all time" rows={Object.entries(data.projects??{}).map(([id,n])=>[projects.find(p=>String(p.id)===id)?.title||"Archived project "+id,n])} empty="Views appear when visitors open a case study."/>
 <Ranking title="Visitors by country · this month" rows={Object.entries(data.countries??{}).map(([code,n])=>[country(code),n])} empty="No visits recorded this month."/>
 </div></>}
 </div>
}
