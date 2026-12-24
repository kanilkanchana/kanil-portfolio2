import {excluded,visitorInfo} from "./visitor-info";
import {createClient} from "@supabase/supabase-js";
import {SUPABASE_URL,SUPABASE_ANON_KEY,isSupabaseConfigured} from "@/lib/supabase/config";
export async function recordMetric(request:Request, kind:"visit"|"project"|"cv",id?:number,visitor?:string){
  if(excluded(request) || !isSupabaseConfigured || /bot|crawler|spider|preview|headless|curl|lighthouse/i.test(request.headers.get("user-agent")||""))return;
  const db=createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await (kind==="visit"?
    db.rpc("portfolio_visit_v2",{browser_id:visitor,...visitorInfo(request.headers)}):
    db.rpc("portfolio_record_v1",{
    kind, browser_id:visitor??null, region:request.headers.get("x-vercel-ip-country")||"ZZ", project_key:id??null
  })).abortSignal(AbortSignal.timeout(5000));
  if(error)throw new Error("Metric unavailable");
}
