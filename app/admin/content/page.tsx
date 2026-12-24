import { redirect } from "next/navigation";
import { getAdminState } from "@/lib/admin/auth";
import { loadCms } from "@/lib/portfolio-cms-loader";
import { Editor } from "@/components/admin/portfolio-editor";
export const dynamic = "force-dynamic";
export default async function AdminContent(){
 const [state, content] = await Promise.all([getAdminState(), loadCms(true)]);
 if(state.status==='signed-out')redirect('/admin/login?next=%2Fadmin%2Fcontent');
 if(state.status!=='admin')return <main className="p-10 text-white"><h1 className="text-2xl">Admin access required</h1><p className="mt-4">Configure Supabase and an authorized admin account first. See ADMIN_SETUP.md.</p></main>;
 if(!content)return <main className="p-10 text-white">Portfolio unavailable. Your saved data is unchanged. <a href="/admin/content">Retry</a></main>;
 return <Editor initial={content} email={state.user.email} />;
}
