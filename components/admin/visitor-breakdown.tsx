"use client";
import {useState} from "react";
export function VisitorBreakdown({ignored,reload,busy}:{
 ignored:boolean;reload:()=>void;busy:boolean
}){
 const [saving,setSaving]=useState(false);
 const [message,notify]=useState("");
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
 </>
}
