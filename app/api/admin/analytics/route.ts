import {getAdminUser} from "@/lib/admin/auth";
import {createClient} from "@/lib/supabase/server";
export const dynamic="force-dynamic";
export async function GET(){
 const admin=await getAdminUser();
 if(!admin)return new Response(null,{status:403});
 const db=await createClient();
 if(!db)return new Response(null,{status:503});
 const start=Date.now();
 const {data,error}=await db.rpc("portfolio_report_v1").abortSignal(AbortSignal.timeout(8000));
 if(error||!data)return new Response(null,{status:503});
 return Response.json({...data,latency:Date.now()-start},{headers:{"Cache-Control":"private, no-store"}});
}
