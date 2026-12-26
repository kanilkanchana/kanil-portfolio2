"use client";
import {useEffect,useState} from "react";
function send(data:object){
 return fetch("/api/metrics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),keepalive:true}).catch(()=>null);
}
export function projectOpened(id:number){void send({kind:"project",id})}
export function Visit(){
 useEffect(()=>{
   let fallback="",period="";
   function track(){
     if(document.visibilityState!=="visible"||!crypto.randomUUID)return;
     const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
     const month=day.slice(0,7);
     if(period!==month){fallback=crypto.randomUUID();period=month}
     let visitor=fallback;
     try{
       const stored=JSON.parse(localStorage.getItem("portfolio-visit")||"null");
       if(stored?.month===month && typeof stored.id==="string")visitor=stored.id;
       if(/^[a-f0-9-]{36}$/i.test(visitor)){
         const [year,m]=month.split("-").map(Number);
         const expires=new Date(Date.UTC(year,m,1)-19800000).toUTCString();
         document.cookie="portfolio_activity="+month+"."+visitor+"; Path=/; SameSite=Lax; Secure; Expires="+expires;
       }
       
       localStorage.setItem("portfolio-visit",JSON.stringify({month,id:visitor}));
     }catch{}
     void send({kind:"visit",visitor}).then(res=>{
       if(res?.ok)try{localStorage.setItem("portfolio-visit",JSON.stringify({month,id:visitor,day,version:2}))}catch{}
     });
   }
   track();
   const timer=setInterval(track,20000);
   document.addEventListener("visibilitychange",track);
   return ()=>{clearInterval(timer);document.removeEventListener("visibilitychange",track)};
 },[]);
 return null;
}

export function VisitorCode(){
 const [code,setCode]=useState("");
 return <div className="mt-2">
  <button type="button" className="text-cyan-200 underline" onClick={()=>{
    let value="";
    try{
      const saved=JSON.parse(localStorage.getItem("portfolio-visit")||"null");
      if(saved?.month===new Date(Date.now()+19800000).toISOString().slice(0,7))value=saved.id.slice(0,8).toUpperCase();
    }catch{}
    setCode(value?"#"+value:"Unavailable");
  }}>Show my browser code</button>
  {code&&<span className="ml-2 font-mono" role="status">{code}</span>}
 </div>
}
