import {getAdminUser} from "@/lib/admin/auth";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
import {excluded} from "@/lib/visitor-info";
import {NextResponse} from "next/server";
export async function GET(request:Request){
 const admin=await getAdminUser();
 if(!admin)return new Response(null,{status:403});
 const db=await createClient();
 if(!db)return new Response(null,{status:503});
 const start=Date.now();
 const {data,error}=await db.rpc("portfolio_report_v3").abortSignal(AbortSignal.timeout(8000));
 if(error||!data)return new Response(null,{status:503});
 return Response.json({...data,excluded:excluded(request),latency:Date.now()-start},{headers:{"Cache-Control":"private, no-store"}});
}

export async function POST(request:Request){
 if(request.headers.get("origin")!==new URL(request.url).origin ||
   !request.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:403});
 if(!await getAdminUser())return new Response(null,{status:403});
 const body=await request.json().catch(()=>null);
 if(typeof body?.ignore!=="boolean" || (body.visitor!=null &&
    (typeof body.visitor!=="string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.visitor))))return new Response(null,{status:400});
 const db=await createClient();
 if(!db)return new Response(null,{status:503});
 const {error}=await db.rpc("portfolio_exclude_v1",{browser_id:body.visitor||null,ignore_browser:body.ignore});
 if(error)return new Response(null,{status:503});
 const res=NextResponse.json({excluded:body.ignore},{headers:{"Cache-Control":"no-store"}});
 res.cookies.set("portfolio_owner",body.ignore?"1":"",{httpOnly:true,secure:true,sameSite:"lax",path:"/",maxAge:body.ignore?34560000:0});
 return res;
}

export async function PATCH(request:Request){
 if(request.headers.get("origin")!==new URL(request.url).origin ||
   !request.headers.get("content-type")?.startsWith("application/json"))return new Response(null,{status:403});
 if(!await getAdminUser())return new Response(null,{status:403});
 const body=await request.json().catch(()=>null);
 if(typeof body?.visitor!=="string" || !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(body.visitor) ||
    typeof body.counted!=="boolean" || (body.nickname!==null && (typeof body.nickname!=="string" ||
    !body.nickname.trim() || body.nickname.length>60)))return new Response(null,{status:400});
 const db=await createClient();
 if(!db)return new Response(null,{status:503});
 const {error}=await db.rpc("portfolio_label_v1",{browser_id:body.visitor,label_text:body.nickname?.trim()??null,include_in_totals:body.counted});
 return new Response(null,{status:error?503:204,headers:{"Cache-Control":"no-store"}});
}
