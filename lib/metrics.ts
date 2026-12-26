import {excluded,visitorInfo} from "./visitor-info";
import {createClient} from "@supabase/supabase-js";
import {SUPABASE_URL,SUPABASE_ANON_KEY,isSupabaseConfigured} from "@/lib/supabase/config";
export async function recordMetric(request:Request, kind:"visit"|"project"|"cv",id?:number,visitor?:string){
  if(excluded(request) || !isSupabaseConfigured || /bot|crawler|spider|preview|headless|curl|lighthouse/i.test(request.headers.get("user-agent")||""))return;
  const cookie=request.headers.get("cookie")?.match(/(?:^|;\s*)portfolio_activity=(\d{4}-\d{2})\.([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:;|$)/i);
  const linked=cookie && cookie[1]===new Date(Date.now()+19800000).toISOString().slice(0,7)?cookie[2]:null;
  const db=createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  const {error}=await (kind==="visit"?
    db.rpc("portfolio_ping_v3",{browser_id:visitor,...visitorInfo(request.headers)}):
    kind==="cv"?db.rpc("portfolio_cv_v3",{browser_id:linked}):db.rpc("portfolio_record_v1",{
    kind, browser_id:visitor??linked, region:request.headers.get("x-vercel-ip-country")||"ZZ", project_key:id??null
  })).abortSignal(AbortSignal.timeout(5000));
  if(error)throw new Error("Metric unavailable");
}
