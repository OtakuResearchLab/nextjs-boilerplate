"use client";

import { useEffect, useState } from "react";
import ProductCard, { type Product } from "./ProductCard";

const STORAGE_KEY = "otaku-lab-recent-product-ids";

function readRecent(): number[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter((id): id is number => typeof id === "number" && Number.isSafeInteger(id) && id > 0))].slice(0, 12)
      : [];
  } catch {
    return [];
  }
}

export default function RecentProducts({ products, currentId }: { products: Product[]; currentId?: number }) {
  const [ids, setIds] = useState<number[]>([]);
  useEffect(() => {
    function refresh() {
      const existing = readRecent();
      const next = currentId == null ? existing : [currentId, ...existing.filter((id) => id !== currentId)].slice(0, 12);
      if (currentId != null) {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // A browser may disable storage; the page must still work.
        }
      }
      setIds(next);
    }
    refresh();
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) setIds(readRecent());
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [currentId]);

  const available = new Map(products.filter((p) => p.published === true).map((p) => [p.id, p]));
  const recent = ids
    .filter((id) => id !== currentId)
    .map((id) => available.get(id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, 5);

  if (!recent.length) {
    return (
      <div className="mt-5 flex min-h-[110px] items-center justify-center rounded-2xl bg-[#f7f5f1] text-sm text-[#8797a2]">
        你尚未瀏覽其他商品。
      </div>
    );
  }

  return (
    <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 2xl:grid-cols-5">
      {recent.map((product) => <ProductCard key={product.id} product={product} compact />)}
    </div>
  );
}
