import Link from "next/link";
import AdminHeader from "../AdminHeader";
import { requireAdmin } from "@/lib/supabase/requireAdmin";
import ProductEditor, { type AdminProduct } from "./ProductEditor";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const { supabase, user } = await requireAdmin();
  const { data, error } = await supabase.from("products").select("*").order("id", { ascending: false });
  return (
    <main className="admin-shell">
      <AdminHeader email={user.email} />
      <section className="mx-auto w-full max-w-7xl px-5 py-8 md:px-8">
        <Link href="/admin" className="admin-link text-sm font-bold">← 返回管理控制台</Link>
        <h1 className="mt-4 text-2xl font-black">商品管理</h1>
        {error ? <p role="alert" className="mt-6 text-red-500">商品讀取失敗，請檢查管理員資料庫權限。</p> :
          <ProductEditor initialProducts={(data ?? []) as AdminProduct[]} />}
      </section>
    </main>
  );
}
