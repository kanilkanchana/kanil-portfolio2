import {createClient} from "@/lib/supabase/server";
import {DEFAULT_CMS,normalizeCms,type CmsData} from "@/lib/portfolio-cms";
export function loadCms(): Promise<CmsData>;
export function loadCms(strict: true): Promise<CmsData | null>;
export async function loadCms(strict = false): Promise<CmsData | null> {
 try {const db=await createClient(); if(!db) return strict ? null : DEFAULT_CMS;
 const {data,error}=await db.from('portfolio_settings').select('content').eq('id',1).maybeSingle();
 if(error || !data) return strict ? null : DEFAULT_CMS;
 return normalizeCms(data.content);
 } catch {return strict ? null : DEFAULT_CMS;}
}
