import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  let ok = false;
  try {
    if (isSupabaseConfigured) {
      const db = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: false, autoRefreshToken: false }
      });
      const { data, error } = await db.from("portfolio_settings")
        .select("id").eq("id", 1).abortSignal(AbortSignal.timeout(8000)).maybeSingle();
      ok = !error && data?.id === 1;
    }
  } catch { /* Never expose provider details */ }
  return Response.json({ ok }, {
    status: ok ? 200 : 503,
    headers: { "Cache-Control": "public, s-maxage=60", "X-Robots-Tag": "noindex" }
  });
}
