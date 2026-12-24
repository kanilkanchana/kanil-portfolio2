import {recordMetric} from "@/lib/metrics";
export async function POST(req:Request){
 if(req.headers.get("origin")!==new URL(req.url).origin || !req.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:403});
 if(Number(req.headers.get("content-length"))>512)return new Response(null,{status:413});
 const body=await req.json().catch(()=>null);
 try{
   if(body?.kind==="visit" && typeof body.visitor==="string" && /^[0-9a-f-]{36}$/i.test(body.visitor))
     await recordMetric(req,"visit",undefined,body.visitor);
   else if(body?.kind==="project" && Number.isSafeInteger(body.id))await recordMetric(req,"project",body.id);
   else return new Response(null,{status:400});
   return new Response(null,{status:204});
 }catch{return new Response(null,{status:503})}
}
