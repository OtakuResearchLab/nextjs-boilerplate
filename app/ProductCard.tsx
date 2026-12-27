import Link from "next/link";

export type Product = {
  id: number;
  name: string | null;
  ip: string | null;
  category: string | null;
  price: number | null;
  status: string | null;
  source_type: string | null;
  region: string | null;
  tags: string[] | null;
  description: string | null;
  images: string[] | null;
  myship_url: string | null;
  featured: boolean | null;
  published: boolean | null;
};

export default function ProductCard({
  product,
  compact = false,
}: {
  product: Product;
  compact?: boolean;
}) {
  return (
    <article className="group overflow-hidden rounded-[20px] border border-[#dedbd5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#60798c]/10">
      <Link href={`/products/${product.id}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#e9edf0]">
          {product.images?.[0] ? (
            <img
              src={product.images[0]}
              alt={product.name ?? "商品圖片"}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#9aa9b3]">
              No Image
            </div>
          )}

          {product.featured && (
            <span className="absolute left-3 top-3 rounded-full bg-[#d68674] px-3 py-1 text-[11px] font-bold text-white">
              PICK
            </span>
          )}
        </div>
      </Link>

      <div className={compact ? "p-3" : "p-4"}>
        <div className="mb-2 flex flex-wrap gap-1.5 text-[10px]">
          {product.ip && (
            <span className="rounded-full bg-[#edf2f5] px-2.5 py-1 text-[#60798c]">
              {product.ip}
            </span>
          )}

          {product.status && (
            <span
              className={`rounded-full px-2.5 py-1 ${
                product.status === "現貨"
                  ? "bg-[#e8f3ec] text-[#568066]"
                  : product.status === "預購"
                    ? "bg-[#fff0df] text-[#b4763e]"
                    : "bg-[#eeeeee] text-[#888888]"
              }`}
            >
              {product.status}
            </span>
          )}
        </div>

        <Link href={`/products/${product.id}`}>
          <h3
            className={`line-clamp-2 font-bold transition hover:text-[#52799a] ${
              compact
                ? "min-h-[42px] text-sm leading-5"
                : "min-h-[48px] leading-6"
            }`}
          >
            {product.name}
          </h3>
        </Link>

        {product.category && (
          <p className="mt-1 text-xs text-[#8b989f]">{product.category}</p>
        )}

        <p
          className={`font-black text-[#52799a] ${
            compact ? "mt-3 text-lg" : "mt-4 text-xl"
          }`}
        >
          NT$ {Number(product.price ?? 0).toLocaleString("zh-TW")}
        </p>
      </div>
    </article>
  );
}

