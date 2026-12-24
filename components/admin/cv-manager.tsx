"use client";
import {useRef} from "react";
import {checkCV,type PortfolioCV} from "@/lib/cv";
import {uploadCV} from "@/app/admin/content/actions";
import {SUPABASE_URL} from "@/lib/supabase/config";

type Props={
  cv?:PortfolioCV; saved?:PortfolioCV; pending:boolean;
  change:(cv?:PortfolioCV)=>void; busy:(state:boolean)=>void; report:(message:string)=>void;
};
export function CvManager({cv,saved,pending,change,busy,report}:Props){
 const input=useRef<HTMLInputElement>(null);
 const modified=cv?.path!==saved?.path || cv?.visible!==saved?.visible;
 async function upload(file?:File){
   if(!file||pending)return;
   busy(true);
   try{
     const message=await checkCV(file);
     if(message){report(message);return}
     report("Uploading CV…");
     const form=new FormData();
     form.set("file",file);
     const result=await uploadCV(form);
     if("error" in result){report(result.error);return}
     change(result.cv);
     report("CV uploaded. Preview it, then click Save changes to publish.");
   }catch{report("CV upload failed. Your published CV is unchanged.")}
   finally{busy(false)}
 }
 const button="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-sm hover:bg-white/10 disabled:opacity-50";
 return <section className="space-y-4 rounded-2xl border border-cyan-300/25 bg-slate-900 p-5">
   <div className="flex flex-wrap items-center justify-between gap-2">
    <h3 className="text-lg font-semibold">Download CV</h3>
    <span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200">{modified?"Unsaved changes":cv?.visible?"Published":cv?"Hidden":"No CV yet"}</span>
   </div>
   <p className="text-sm text-slate-300">Upload a public PDF up to 4 MB. Save changes to update the hero and footer buttons.</p>
   {cv&&<div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-950/60 p-4">
     <span className="rounded-md border border-cyan-300/30 p-2 text-xs font-bold text-cyan-200">PDF</span>
     <div className="min-w-0"><strong className="break-all">Kanil-Kanchana-CV.pdf</strong>
     <p className="text-xs text-slate-400">{Math.ceil(cv.size/1000)} KB · Uploaded {cv.updated.slice(0,10)}</p></div>
     <a className={button+" ml-auto"} href={SUPABASE_URL+"/storage/v1/object/public/portfolio-media/"+cv.path} target="_blank" rel="noreferrer">Preview PDF ↗</a>
   </div>}
   <div className="flex flex-wrap items-center gap-3">
     <input ref={input} type="file" hidden accept=".pdf,application/pdf" onChange={e=>{const file=e.target.files?.[0];e.target.value="";void upload(file)}}/>
     <button type="button" disabled={pending} className="rounded-lg bg-cyan-300 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-50" onClick={()=>input.current?.click()}>{cv?"Replace CV":"Upload CV"}</button>
     {cv&&<label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-cyan-400" disabled={pending} checked={cv.visible} onChange={e=>{change({...cv,visible:e.target.checked});report("Save changes to update CV visibility.")}}/>Show Download CV</label>}
     {modified&&<button disabled={pending} className={button} onClick={()=>{change(saved);report("CV changes discarded.")}}>Undo CV changes</button>}
     {saved?.visible&&<a className="text-sm text-cyan-200 underline" href="/cv" download>Test published download</a>}
   </div>
   <p className="text-xs text-slate-400">Files are stored in public media. Hiding or replacing a CV removes its portfolio link but does not delete the original file.</p>
 </section>
}
