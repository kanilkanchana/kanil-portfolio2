import {InstitutionLogo,logoStyle,styles} from "@/components/portfolio/institution-logo";
import {useState} from "react";
import type {Experience} from "@/types/portfolio-types";
import {educationPhotos} from "@/lib/education";
import {uploadImage} from "./upload-images";

export function EducationLogos({item,change,busy,setBusy}:{
  item:Experience;
  change:(fields:Partial<Experience>)=>void;
  busy:boolean;
  setBusy:(busy:boolean)=>void;
}){
  const [status,setStatus]=useState("");
  const photos=educationPhotos(item);
  function update(next:typeof photos){
    change({photos:next,campusPhoto:next.find(p=>!p.hidden)?.url||""});
  }
  async function upload(files:File[],logo:boolean){
    if(!files.length||busy)return;
    setBusy(true);
    const added:typeof photos=[];
    const errors:string[]=[];
    try{
      for(const [i,file] of files.entries()){
        setStatus("Uploading "+(i+1)+" of "+files.length+" · "+file.name);
        try{
          const url=await uploadImage(file);
          if(logo)change({logoUrl:url,logoStyle:file.type==="image/png"?"none":item.logoStyle??"rectangle"});
          else added.push({url,caption:""});
        }catch(e){errors.push(file.name+" · "+(e instanceof Error?e.message:"Upload failed"))}
      }
      if(added.length)change({photos:[...photos,...added],showPhoto:true,campusPhoto:photos.find(p=>!p.hidden)?.url||added[0].url});
      setStatus((files.length-errors.length)+" of "+files.length+" uploaded. "+errors.join(" "));
    } finally {setBusy(false)}
  }
  const picker="mt-2 block w-full file:mr-2 file:rounded-lg file:bg-cyan-200 file:px-3 file:py-2 file:text-slate-950";
  return <fieldset disabled={busy} className="my-4 space-y-4 rounded-xl border border-white/10 bg-slate-950/30 p-4 text-sm text-slate-300">
    <legend className="px-2 text-cyan-200">Logo & photos · PNG, JPG, WebP · 5 MB each</legend>
    <div className="grid gap-4 lg:grid-cols-2">
      <label className="min-w-0">Logo / badge
        <input type="file" className={picker} accept="image/png,image/jpeg,image/webp" onChange={e=>{void upload(Array.from(e.target.files??[]),true);e.target.value=""}}/>
      </label>
      <label className="min-w-0">Add photos · select multiple
        <input type="file" multiple className={picker} accept="image/png,image/jpeg,image/webp" onChange={e=>{void upload(Array.from(e.target.files??[]),false);e.target.value=""}}/>
      </label>
    </div>
    <p role="status" className="break-words text-cyan-200">{status}</p>
    {item.logoUrl && <div className="flex flex-wrap items-center gap-4">
      <InstitutionLogo item={item}/>
      <div role="group" aria-label="Logo style" className="flex flex-wrap gap-2">
        {Object.entries(styles).map(([key,text])=><button type="button" key={key}
          aria-pressed={logoStyle(item)===key} onClick={()=>change({logoStyle:key as keyof typeof styles})}
          className="rounded-lg border border-white/15 px-3 py-2 text-xs aria-pressed:bg-cyan-300 aria-pressed:text-slate-950">{text}</button>)}
      </div>
      <button className="text-rose-200" onClick={()=>change({logoUrl:""})}>Remove logo</button>
    </div>}
    {photos.length>0 && <label className="flex gap-2"><input type="checkbox" checked={item.showPhoto!==false} onChange={e=>change({showPhoto:e.target.checked})}/> Show gallery</label>}
    {photos.map((photo,i)=><div key={photo.url} className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.url} className="h-16 w-24 rounded-lg object-cover" alt={"Photo "+(i+1)}/>
      <label className="min-w-0 flex-1 basis-40">Photo {i+1}
        <input className="mt-1 block w-full rounded-lg bg-slate-950 p-2" placeholder="Photo description" value={photo.caption} onChange={e=>update(photos.map((p,j)=>i===j?{...p,caption:e.target.value}:p))}/>
      </label>
      <button className="text-cyan-200" onClick={()=>update(photos.map((p,j)=>i===j?{...p,hidden:!p.hidden}:p))}>{photo.hidden?"Show":"Hide"}</button>
      {i>0 && <button onClick={()=>update([{...photo,hidden:false},...photos.filter((_,j)=>i!==j)])}>Make cover</button>}
      <button className="text-rose-200" onClick={()=>{if(confirm("Remove photo from this entry?"))update(photos.filter((_,j)=>i!==j))}}>Remove</button>
    </div>)}
    <label className="block">Description<textarea className="mt-1 block w-full rounded-lg bg-slate-950 p-3" rows={3} value={item.description??""} onChange={e=>change({description:e.target.value})}/></label>
    <p className="text-xs">{item.hidden?"Hidden · Choose Show, then Save changes.":"Save changes to publish edits."}</p>
  </fieldset>
}
