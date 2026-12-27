"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import AccountControl from "./AccountControl";

type HeaderFilters = { ip?: string; category?: string; type?: string; region?: string };

export default function SiteHeader({ query = "", filters = {} }: { query?: string; filters?: HeaderFilters }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);
  const filterInputs = Object.entries(filters).filter(([key, value]) =>
    ["ip", "category", "type", "region"].includes(key) && value && value !== "全部"
  );
  return (
    <header className="sticky top-0 z-50 border-b border-[#dedbd5] bg-[#f7f5f1]/95 backdrop-blur">
      <div className="w-full px-4 py-3 md:px-8 md:py-4 xl:px-10 2xl:px-12">
        
        {/* 第一排 */}
        <div className="flex items-center gap-3 md:gap-5">
          <button
            type="button"
            aria-label={menuOpen ? "關閉選單" : "開啟選單"}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-2xl text-[#60798c] transition hover:bg-[#ebeef0] md:h-11 md:w-11"
          >
            ☰
          </button>

          {menuOpen && (
            <nav id="site-menu" aria-label="網站選單" className="absolute left-4 top-full mt-2 w-60 rounded-[22px] border border-[#dedbd5] bg-white p-3 shadow-xl md:left-8 xl:left-10">
              {[
                { href: "/", label: "首頁" },
                { href: "/products", label: "商品一覽" },
                { href: "/events", label: "相關活動資訊" },
                { href: "/#about", label: "關於宅研所" },
                ...(isAdmin ? [{ href: "/admin", label: "管理後台" }] : []),
              ].map((item) => (
                <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#526b7d] hover:bg-[#eef3f6]">
                  {item.label}
                </Link>
              ))}
            </nav>
          )}

          <Link href="/" className="min-w-0 shrink-0">
            <h1 className="text-[24px] font-black leading-none tracking-wider sm:text-[26px] md:text-[32px]">
              宅研所
            </h1>

            <p className="mt-1 text-[9px] tracking-[0.28em] text-[#7890a3] sm:text-[10px] md:text-[11px]">
              OTAKU LAB
            </p>
          </Link>

          <div className="hidden border-l border-[#d8d8d5] pl-5 lg:block">
            <p className="text-sm font-medium text-[#6f818d]">
              研究你的熱愛，整理值得收藏的 ACG 周邊。
            </p>
          </div>

          <div className="ml-auto flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              href="/products"
              className="hidden shrink-0 rounded-full bg-[#344b5e] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#263746] md:block"
            >
              商品一覽
            </Link>

            {/* 桌機搜尋框 */}
            <form action="/products#products" method="get" role="search" className="hidden items-center rounded-full border border-[#ccd4da] bg-white px-5 py-2.5 md:flex md:w-[300px] lg:w-[340px] xl:w-[440px] min-w-0">
              <button type="submit" aria-label="搜尋" className="mr-3 text-[#9aa9b3]">⌕</button>

              {filterInputs.map(([key, value]) => <input type="hidden" key={key} name={key} value={value} />)}
              <input key={query} type="search" enterKeyHint="search" name="q" aria-label="搜尋商品、作品或關鍵字" defaultValue={query} maxLength={200} placeholder="搜尋商品、作品或關鍵字" className="min-w-0 w-full truncate bg-transparent text-sm text-[#263746] placeholder:text-[#9aa9b3] focus:outline-none" />
            </form>

            <ThemeToggle />
            <AccountControl onAdminChange={setIsAdmin} />
          </div>
        </div>

        {/* 手機版第二排搜尋框 */}
        <form action="/products#products" method="get" role="search" className="mt-3 flex w-full items-center rounded-full border border-[#ccd4da] bg-white px-4 py-2.5 md:hidden">
          <button type="submit" aria-label="搜尋" className="mr-3 shrink-0 text-[#9aa9b3]">⌕</button>

          {filterInputs.map(([key, value]) => <input type="hidden" key={key} name={key} value={value} />)}
          <input key={query} type="search" enterKeyHint="search" name="q" aria-label="搜尋商品、作品或關鍵字" defaultValue={query} maxLength={200} placeholder="搜尋商品、作品或關鍵字" className="min-w-0 w-full truncate bg-transparent text-sm text-[#263746] placeholder:text-[#9aa9b3] focus:outline-none" />
        </form>
      </div>
    </header>
  );
}
