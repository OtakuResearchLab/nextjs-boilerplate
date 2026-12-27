import Link from "next/link";
import AdminHeader from "../AdminHeader";
import { requireAdmin } from "@/lib/supabase/requireAdmin";
import EventReview, { type ReviewEvent } from "./EventReview";

export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const { supabase, user } = await requireAdmin();
  const { data, error } = await supabase.from("events").select("id,title,ip,event_date,end_date,status,region,city,primary_source_url,description,event_sources(source_url,source_name)").order("created_at",{ascending:false});
  return <main className="admin-shell"><AdminHeader email={user.email}/><section className="mx-auto max-w-7xl px-5 py-8 md:px-8">
    <Link href="/admin" className="admin-link text-sm font-bold">← 返回管理控制台</Link><h1 className="mt-4 text-2xl font-black">活動審核</h1>
    {error?<p role="alert" className="mt-6 text-red-500">活動讀取失敗，請檢查管理員資料庫權限。</p>:<EventReview initialEvents={(data??[]) as ReviewEvent[]}/>}
  </section></main>;
}
