import { loadCms } from "@/lib/portfolio-cms-loader";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { validCV } from "@/lib/cv";

export const dynamic = "force-dynamic";
import {after} from "next/server";
import {recordMetric} from "@/lib/metrics";
export async function GET(request:Request) {
  const unavailable = (status:number) => new Response("CV unavailable.", {
    status, headers:{"Cache-Control":"no-store"}
  });
  try {
    const data = await loadCms(true);
    if (!data) return unavailable(503);
    const cv = data.cv;
    if (!validCV(cv) || !cv.visible) return unavailable(404);
    const response = await fetch(SUPABASE_URL + "/storage/v1/object/public/portfolio-media/" + cv.path, {
      cache:"no-store", redirect:"error", signal:AbortSignal.timeout(15000)
    });
    if (!response.ok) return unavailable(503);
    const pdf = await response.blob();
    if (pdf.size !== cv.size || await pdf.slice(0,5).text() !== "%PDF-") return unavailable(503);
    if(request.method==="GET" && !request.headers.has("range") && !request.headers.get("purpose")?.includes("prefetch")){
      after(async()=>{try{await recordMetric(request,"cv")}catch{/* A metrics outage must not block downloads. */}});
    }
    return new Response(pdf, {headers:{
      "Content-Type":"application/pdf",
      "Content-Disposition":'attachment; filename="Kanil-Kanchana-CV.pdf"',
      "Cache-Control":"private, no-store",
      "X-Content-Type-Options":"nosniff",
      "X-Robots-Tag":"noindex"
    }});
  } catch {return unavailable(503)}
}
