import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import SiteHeader from "./SiteHeader";
import HomeFilter from "./HomeFilter";
import ActivityPanel from "./ActivityPanel";
import PartnersPanel from "./PartnersPanel";
import ProductCard, { type Product } from "./ProductCard";
import RecentProducts from "./RecentProducts";

export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
);

export default async function Home() {
  const { data: products, error } = await supabase
    .from("products")
    .select("*")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen theme-background theme-text p-8">
        <h1 className="text-2xl font-bold">宅研所</h1>
        <p className="mt-4 text-red-500">
          商品讀取失敗：{error.message}
        </p>
      </main>
    );
  }

  const allProducts = (products ?? []) as Product[];

  const latestProducts = allProducts.slice(0, 5);

  const featuredProducts = allProducts
    .filter((product) => product.featured)
    .slice(0, 8);

  const ipList = Array.from(
    new Set(
      allProducts
        .map((product) => product.ip)
        .filter((value): value is string => Boolean(value))
    )
  );

  const categoryList = Array.from(
    new Set(
      allProducts
        .map((product) => product.category)
        .filter((value): value is string => Boolean(value))
    )
  );

  const typeList = Array.from(
    new Set(
      allProducts
        .map((product) => product.source_type)
        .filter((value): value is string => Boolean(value))
    )
  );

  const regionList = Array.from(
    new Set(
      allProducts
        .map((product) => product.region)
        .filter((value): value is string => Boolean(value))
    )
  );

  return (
    <main className="min-h-screen bg-[#f7f5f1] text-[#263746]">
      <SiteHeader />

      {/* Main */}
      <section className="w-full px-5 py-7 md:px-8 xl:px-10 2xl:px-12">
        <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)_250px]">

          {/* LEFT */}
          <aside className="space-y-6">

            {/* 作品選單 */}
            <div className="rounded-[22px] border border-[#dedbd5] bg-white p-5">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#88a1b4]">
                IP / SERIES
              </p>

              <h2 className="mt-1 text-xl font-black">
                作品選單
              </h2>

              <div className="mt-4 space-y-1">
                <Link
                  href="/products"
                  className="block rounded-xl bg-[#344b5e] px-3 py-2.5 text-sm font-bold text-white"
                >
                  全部商品
                </Link>

                {ipList.map((ip) => (
                  <Link
                    key={ip}
                    href={`/products?ip=${encodeURIComponent(ip)}#products`}
                    className="block rounded-xl px-3 py-2.5 text-sm text-[#526b7d] transition hover:bg-[#eef3f6] hover:text-[#344b5e]"
                  >
                    {ip}
                  </Link>
                ))}
              </div>
            </div>

            {/* 商品篩選 */}
            <HomeFilter
              categories={categoryList}
              types={typeList}
              regions={regionList}
            />

          </aside>

          {/* CENTER */}
          <div className="min-w-0 space-y-8">

            {/* 新品上架 */}
            <section className="rounded-[24px] border border-[#dedbd5] bg-white p-5 md:p-6">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#88a1b4]">
                    NEW ARRIVALS
                  </p>

                  <h2 className="mt-1 text-2xl font-black">
                    新品上架
                  </h2>
                </div>

                <Link
                  href="/products"
                  className="text-sm font-semibold text-[#52799a] hover:underline"
                >
                  查看全部 →
                </Link>
              </div>

              {latestProducts.length === 0 ? (
                <div className="mt-5 rounded-2xl bg-[#f7f5f1] p-8 text-center text-sm text-[#8797a2]">
                  目前尚無商品。
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">
                  {latestProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                    />
                  ))}
                </div>
              )}
            </section>

            {/* 熱門商品 */}
            <section className="rounded-[24px] border border-[#dedbd5] bg-white p-5 md:p-6">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#88a1b4]">
                  POPULAR
                </p>

                <h2 className="mt-1 text-2xl font-black">
                  熱門商品
                </h2>
              </div>

              {featuredProducts.length === 0 ? (
                <div className="mt-5 rounded-2xl bg-[#f7f5f1] p-8 text-center text-sm text-[#8797a2]">
                  熱門商品準備中。
                </div>
              ) : (
                <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-4">
                  {featuredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Recently Viewed */}
            <section className="rounded-[24px] border border-[#dedbd5] bg-white p-5 md:p-6">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#88a1b4]">
                RECENTLY VIEWED
              </p>

              <h2 className="mt-1 text-2xl font-black">
                你曾瀏覽過
              </h2>

              <RecentProducts products={allProducts} />
            </section>

          </div>

          {/* RIGHT */}
          <aside className="space-y-6">

            {/* Events */}
            <ActivityPanel />

            {/* Partners */}
            <PartnersPanel />

          </aside>
        </div>
      </section>

      {/* About / Social Links */}
      <section
        id="about"
        className="border-t border-[#dedbd5] bg-[#ebe8e1]"
      >
        <div className="mx-auto max-w-7xl px-5 py-7 md:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            {/* 品牌說明 */}
            <div>
              <h2 className="text-xl font-black">
                宅研所 OTAKU LAB
              </h2>

              <p className="mt-3 max-w-xl text-sm leading-7 text-[#647785]">
                ACG 商品展示與選品平台。商品資訊於宅研所展示，
                實際訂購將導向賣貨便完成交易。
              </p>
            </div>

            {/* 社群入口 */}
            <div className="flex flex-wrap gap-2">

              <a
                href="https://www.facebook.com/OtakuResearchLab"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#ccd4da] bg-white px-4 py-3 text-sm font-bold text-[#526b7d] transition hover:-translate-y-0.5 hover:bg-[#eef3f6]"
              >
                宅研所粉專
              </a>

              <a
                href="https://www.facebook.com/groups/otakuresearchlab"
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-[#ccd4da] bg-white px-4 py-3 text-sm font-bold text-[#526b7d] transition hover:-translate-y-0.5 hover:bg-[#eef3f6]"
              >
                宅研所社團
              </a>

              <div
                title="LINE ID：@615cceko"
                className="cursor-default rounded-xl border border-[#ccd4da] bg-white px-4 py-3 text-sm font-bold text-[#526b7d]"
              >
                宅研所官方LINE：@615cceko
              </div>

            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#263746] px-5 py-3 text-center text-[11px] tracking-wider text-[#aebac3]">
        © 2026 OTAKU LAB · 宅研所
      </footer>
    </main>
  );
}
