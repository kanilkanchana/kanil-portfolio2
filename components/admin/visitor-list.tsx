"use client";
import {useState} from "react";
const clock=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Colombo",dateStyle:"medium",timeStyle:"medium"});
export type Visitor={arrived?:string;seen?:string;watching?:boolean;visitor:string;nickname:string|null;counted:boolean;country:string;city:string;device:string;last_day:string;active_days:number};
type Props={people:Visitor[];country:(code:string)=>string;reload:()=>void;busy:boolean};
const chip="rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold hover:border-cyan-300/60 disabled:opacity-50";
const box="rounded-2xl border border-white/10 bg-[#122033] p-4 sm:p-5";
const code=(id:string)=>id.slice(0,8).toUpperCase();
export function VisitorList({people,country,reload,busy}:Props){
 const [search,find]=useState("");
 const [device,filter]=useState("");
 const [edit,select]=useState<Visitor|null>(null);
 const [name,rename]=useState("");
 const [counted,count]=useState(false);
 const [saving,lock]=useState(false);
 const [status,notify]=useState("");
 const disabled=busy||saving;
 const known=people.filter(v=>v.nickname);
 const excluded=known.filter(v=>!v.counted);
 const normal=people.filter(v=>!v.nickname);
 const match=(v:Visitor)=>(!device||device===v.device)&&[v.nickname,code(v.visitor),country(v.country),v.city,v.device].join(" ").toLowerCase().includes(search.trim().toLowerCase());
 function begin(v:Visitor){select(v);rename(v.nickname??"");count(v.nickname?v.counted:false);notify("")}
 async function save(v:Visitor,nickname:string|null,include:boolean){
   if(disabled)return;
   lock(true);notify("");
   try{
     const r=await fetch("/api/admin/analytics",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({visitor:v.visitor,nickname,counted:include})});
     if(!r.ok)throw Error();
     select(null);notify(nickname?nickname+(include?" is included in main totals.":" is counted separately."):"Label removed. This browser is counted normally.");reload();
   }catch{notify("Could not save. Refresh the dashboard and try again.")}
   finally{lock(false)}
 }
 function row(v:Visitor){
  const editing=edit?.visitor===v.visitor;
  return <div key={v.visitor} className="border-t border-white/10 py-3">
   <div className="flex flex-wrap items-center justify-between gap-3">
    <div className="min-w-0 flex-1">
     <div className="flex flex-wrap items-center gap-2">{v.nickname&&<strong className="break-all">{v.nickname}</strong>}
      <code className="text-xs text-cyan-200">#{code(v.visitor)}</code>
      {v.nickname&&<span className={"rounded-full px-2 py-1 text-xs "+(v.counted?"bg-emerald-300/10 text-emerald-200":"bg-amber-200/10 text-amber-200")}>{v.counted?"Counted":"Excluded"}</span>}</div>
     <p className="my-1 text-sm">{country(v.country)} · {v.city} · {v.device}</p>
     <p className="text-xs text-slate-400">{v.watching&&<strong className="mr-2 rounded-full bg-emerald-400/10 px-2 py-1 text-emerald-300">● Watching</strong>}
     {v.arrived&&v.seen?<span>Arrived {clock.format(new Date(v.arrived))} · Last seen {clock.format(new Date(v.seen))}</span>:"Last visit "+v.last_day+" · Time unavailable"} · {v.active_days} active {v.active_days===1?"day":"days"}</p>
    </div>
    {!editing&&<div className="flex flex-wrap gap-2">
     {v.nickname&&<button className={chip} disabled={disabled||!!edit} onClick={()=>save(v,v.nickname,!v.counted)}>{v.counted?"Exclude":"Count"}</button>}
     <button className={chip+" text-cyan-200"} disabled={disabled||!!edit} onClick={()=>begin(v)}>{v.nickname?"Edit label":"I know who this is"}</button>
    </div>}
   </div>
   {editing&&<form className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-slate-950/50 p-3" onSubmit={e=>{e.preventDefault();if(name.trim())void save(v,name.trim(),counted)}}>
    <label className="min-w-0 grow text-xs text-slate-300">Private nickname
     <input autoFocus required maxLength={60} disabled={saving} value={name} onChange={e=>rename(e.target.value)} className="mt-1 block w-full rounded-lg border border-white/20 bg-slate-900 p-2 text-sm text-white"/>
    </label>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={saving} checked={counted} onChange={e=>count(e.target.checked)}/>Include in main totals</label>
    <button className={chip+" bg-cyan-300 text-slate-950"} disabled={disabled||!name.trim()}>Save label</button>
    <button className={chip} type="button" disabled={saving} onClick={()=>select(null)}>Cancel</button>
    {v.nickname&&<button className={chip+" text-rose-200"} type="button" disabled={disabled} onClick={()=>save(v,null,true)}>Remove label</button>}
   </form>}
  </div>
 }
 return <section className={box}>
  <h3 className="text-base font-semibold">Visitor locations & devices · This month</h3>
  <p className="my-2 text-xs leading-5 text-slate-400">Each row is one browser. Cities are approximate. Match the code under Site analytics in the visitor’s footer before labelling. Codes change monthly or when browser storage is cleared.</p>
  <div className="my-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
   {[["Known visitors",known.length],["Counted known",known.length-excluded.length],["Excluded known",excluded.length],["Unlabelled",normal.length]].map(([label,n])=><div key={label} className="rounded-xl bg-slate-950/50 p-3"><span className="block text-xs text-slate-300">{label}</span><strong className="mt-1 block text-xl text-cyan-200">{n}</strong></div>)}
  </div>
  <div className="flex flex-wrap gap-2">
   <input type="search" disabled={!!edit} aria-label="Search visitors" value={search} onChange={e=>find(e.target.value)} placeholder="Name, code, country or city" className="min-w-0 flex-1 rounded-lg border border-white/15 bg-slate-950/60 px-3 py-2 text-sm"/>
   <select disabled={!!edit} className="rounded-lg bg-slate-900 p-2" aria-label="Device type" value={device} onChange={e=>filter(e.target.value)}>
    <option value="">All devices · {people.length}</option>
    {Array.from(new Set(people.map(v=>v.device))).map(d=><option key={d} value={d}>{d} · {people.filter(v=>v.device===d).length}</option>)}
   </select>
  </div>
  <p role="status" className="mt-2 text-sm text-cyan-200">{status}</p>
  <h4 className="mb-2 mt-5 font-semibold">Known visitors · {known.filter(match).length}</h4>
  <div className="max-h-96 overflow-auto">{known.filter(match).map(row)}</div>
  {!known.filter(match).length&&<p className="text-sm text-slate-400">No matching labels.</p>}
  <h4 className="mb-2 mt-5 font-semibold">Unlabelled visitors · {normal.filter(match).length}</h4>
  <div className="max-h-96 overflow-auto">{normal.filter(match).map(row)}</div>
  {!normal.filter(match).length&&<p className="text-sm text-slate-400">No matching browsers.</p>}
  <p className="mt-4 text-xs leading-5 text-slate-400">Excluded browsers stay here for separate counting. The main visitor charts and country totals omit them. Project opens and CV downloads are separate aggregate counters.</p>
 </section>
}
