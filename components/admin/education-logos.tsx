import { useState } from "react";
import type { Experience } from "@/types/portfolio-types";
import { institution } from "@/lib/education";
import { uploadImage } from "./upload-images";

export function EducationLogos({item,change,busy,setBusy}:{
  item:Experience;
  change:(fields:Partial<Experience>)=>void;
  busy:boolean;
  setBusy:(busy:boolean)=>void;
}) {
  const values={...institution(item),campusPhoto:item.campusPhoto};
  const [status,setStatus]=useState("");
  const cls="mt-1 w-full rounded-xl border border-white/15 bg-slate-950/70 p-3 text-white";
  async function upload(file:File,key:"logoUrl"|"universityLogo"|"campusPhoto"){
    setBusy(true);
    setStatus("Uploading "+file.name);
    try{
      const url=await uploadImage(file);
      change({[key]:url});
      setStatus("✓ Upload successful. Save changes to publish.");
    } catch(error){
      setStatus(error instanceof Error ? error.message : "Upload failed");
    } finally{setBusy(false)}
  }
  return <fieldset disabled={busy} className="my-4 space-y-3 rounded-xl border border-white/10 p-4 text-sm text-slate-300">
    <legend className="px-2 text-cyan-200">School, campus & university</legend>
    <label className="block">Degree pathway · awarding university (optional)
      <input className={cls} value={values.university} onChange={e=>change({university:e.target.value})}/>
    </label>
    <div className="grid gap-4 lg:grid-cols-2">
      {(["logoUrl","universityLogo","campusPhoto"] as const).filter(k=>k!=="campusPhoto"||item.showPhoto).map(key=><div key={key} className="min-w-0 space-y-2">
        <label className="block">{key==="logoUrl"?"School or campus logo":key==="campusPhoto"?"Campus photo":"University logo"} · PNG, JPG, WebP
          <input className="mt-2 block w-full file:mr-2 file:rounded-lg file:bg-cyan-200 file:px-3 file:py-2 file:text-slate-950" type="file" accept="image/png,image/jpeg,image/webp"
            onChange={e=>{const file=e.target.files?.[0];e.target.value="";if(file)void upload(file,key)}}/>
        </label>
        {values[key] && <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={values[key]} className="h-14 w-36 rounded-lg bg-white object-contain p-2" alt="Logo preview"/>
          <button className="text-rose-200" onClick={()=>{change({[key]:""});setStatus("")}}>Remove</button>
        </div>}
      </div>)}
    </div>
    <p role="status">{status}</p>
  </fieldset>
}
