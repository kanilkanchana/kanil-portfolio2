"use client";
import {useState} from "react";
export type LocationRow={country:string;city:string;device:string;visitors:number};
export function VisitorBreakdown({rows,ignored,reload,country,busy}:{
 rows:LocationRow[];ignored:boolean;reload:()=>void;country:(s:string)=>string;busy:boolean
}){
 const [saving,setSaving]=useState(false);
 const [message,notify]=useState("");
 const [query,search]=useState("");
 const [device,filter]=useState("");
 const devices=Array.from(new Set(rows.map(r=>r.device)));
 const matches=rows.filter(r=>(!device||device===r.device)&&
  [country(r.country),r.country,r.city,r.device].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 async function toggle(){
  setSaving(true);notify("");
  let stored;
  try{stored=JSON.parse(localStorage.getItem("portfolio-visit")||"null")}catch{}
  try{
   const response=await fetch("/api/admin/analytics",{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ignore:!ignored,visitor:stored?.id||null})});
   if(!response.ok)throw Error();
   if(ignored && stored)try{localStorage.setItem("portfolio-visit",JSON.stringify({...stored,day:null}))}catch{}
   notify(ignored?"Counting enabled for this browser.":"This browser is excluded. Your charts are refreshing.");
   reload();
  }catch{notify("Could not change this setting. Refresh and try again.")}
  finally{setSaving(false)}
 }
 return <>
  <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-300/20 bg-[#102436] p-5">
   <div className="max-w-xl"><h3 className="font-semibold">My device <span className="ml-2 rounded-full bg-slate-950/60 px-3 py-1 text-xs text-cyan-200">{ignored?"Excluded":"Counted"}</span></h3>
   <p className="mt-2 text-xs leading-5 text-slate-300">Applies to this browser on this site, even after sign-out. Excludes visits linked to the current browser ID and future project views and CV downloads. Repeat on each personal browser.</p>
   {message&&<p role="status" className="mt-2 text-sm text-cyan-200">{message}</p>}</div>
   <button aria-pressed={ignored} disabled={busy||saving} onClick={toggle} className="rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50">{saving?"Updating…":ignored?"Count this browser":"Exclude this browser"}</button>
  </section>
  <section className="min-w-0 rounded-2xl border border-white/10 bg-[#122033] p-5">
   <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">Visitor locations & devices · This month</h3>
   <input type="search" aria-label="Filter visitor locations" placeholder="Search country or city" value={query} onChange={e=>search(e.target.value)} className="min-w-0 max-w-full rounded-lg border border-white/15 bg-slate-950/60 px-3 py-2 text-sm"/></div>
   <div className="my-4 flex flex-wrap gap-2">{["",...devices].map(label=><button key={label} aria-pressed={device===label} onClick={()=>filter(label)} className="rounded-full border border-white/15 px-3 py-1.5 text-xs aria-pressed:bg-cyan-300 aria-pressed:text-slate-950">{label||"All devices"} · {rows.reduce((n,r)=>n+(!label||r.device===label?r.visitors:0),0)}</button>)}</div>
   <div className="max-h-80 overflow-auto"><table className="w-full min-w-[460px] text-left text-sm">
    <thead className="sticky top-0 bg-[#0c1929] text-xs text-slate-300"><tr>{["Country","Approx. city","Device","Visitors"].map(x=><th key={x} className="p-3 last:text-right">{x}</th>)}</tr></thead>
    <tbody>{matches.map((row,i)=><tr key={i} className="border-b border-white/10"><td className="p-3">{country(row.country)}</td><td className="p-3">{row.city}</td><td className="p-3 text-slate-300">{row.device}</td><td className="p-3 text-right font-semibold text-cyan-200">{row.visitors}</td></tr>)}</tbody>
   </table></div>
   {!matches.length&&<p className="py-4 text-sm text-slate-400">{rows.length?"No matches.":"No visitors recorded after exclusions."}</p>}
   <p className="mt-3 text-xs leading-5 text-slate-400">Based on each browser’s latest recorded visit this month. A mobile network or VPN may show a different city. Earlier visits may show Unknown.</p>
  </section>
 </>
}
