import type {Experience} from "@/types/portfolio-types";

export function reorder(items: Experience[], from: number, to: number) {
  if(from===to || to<0 || to>=items.length)return items;
  const next=items.slice();
  const [entry]=next.splice(from,1);
  next.splice(to,0,entry);
  return next;
}

export function DisplayOrder({items,index,disabled,change}:{items:Experience[];index:number;disabled:boolean;change:(items:Experience[])=>void}){
  function move(to:number){change(reorder(items,index,to))}
  const btn="min-h-10 rounded-lg border border-white/15 px-3 hover:bg-white/10 disabled:opacity-35";
  return <fieldset disabled={disabled} className="my-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-950/40 p-3 text-sm text-cyan-100">
    <label className="mr-auto flex items-center gap-2">Display order
      <select className="rounded-lg border border-white/20 bg-slate-900 p-2" value={index} onChange={e=>move(Number(e.target.value))}>
        {items.map((_,i)=><option key={i} value={i}>{i+1} of {items.length}</option>)}
      </select>
    </label>
    <button type="button" disabled={!index} className={btn} onClick={()=>move(0)}>Move to top</button>
    <button type="button" disabled={!index} className={btn} onClick={()=>move(index-1)}>↑ Up</button>
    <button type="button" disabled={index===items.length-1} className={btn} onClick={()=>move(index+1)}>↓ Down</button>
  </fieldset>
}
