"use client";
import {useEffect} from "react";
function send(data:object){
 return fetch("/api/metrics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data),keepalive:true}).catch(()=>null);
}
export function projectOpened(id:number){void send({kind:"project",id})}
export function Visit(){
 useEffect(()=>{
   function track(){
     if(document.visibilityState!=="visible"||!crypto.randomUUID)return;
     const day=new Date(Date.now()+19800000).toISOString().slice(0,10);
     const month=day.slice(0,7);
     let visitor=crypto.randomUUID() as string;
     try{
       const stored=JSON.parse(localStorage.getItem("portfolio-visit")||"null");
       if(stored?.month===month && typeof stored.id==="string")visitor=stored.id;
       if(stored?.day===day && stored?.version===2)return;
       localStorage.setItem("portfolio-visit",JSON.stringify({month,id:visitor}));
     }catch{}
     void send({kind:"visit",visitor}).then(res=>{
       if(res?.ok)try{localStorage.setItem("portfolio-visit",JSON.stringify({month,id:visitor,day,version:2}))}catch{}
     });
   }
   const timer=setTimeout(track,100);
   document.addEventListener("visibilitychange",track);
   return ()=>{clearTimeout(timer);document.removeEventListener("visibilitychange",track)};
 },[]);
 return null;
}
