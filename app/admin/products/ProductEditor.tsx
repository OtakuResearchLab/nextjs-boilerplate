"use client";
import { useState, type FormEvent } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export type AdminProduct = {
  id: number; name: string | null; ip: string | null; category: string | null;
  price: number | null; status: string | null; source_type: string | null;
  region: string | null; channel: string | null; description: string | null;
  tags: string[] | null; images: string[] | null; myship_url: string | null;
  featured: boolean | null; published: boolean | null;
};

type Draft = Omit<AdminProduct, "id"> & { id?: number };
const blank: Draft = { name:"", ip:"", category:"", price:0, status:"現貨", source_type:"", region:"", channel:"", description:"", tags:[], images:[], myship_url:"", featured:false, published:false };
const writesEnabled = process.env.NEXT_PUBLIC_ADMIN_WRITES_ENABLED === "true";
const inputClass = "admin-input mt-2 rounded-xl px-3 py-2.5 text-sm";

function validHttps(value: string) {
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}
function validMyship(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" && url.hostname === "myship.7-11.com.tw"; } catch { return false; }
}

export default function ProductEditor({ initialProducts }: { initialProducts: AdminProduct[] }) {
  const [products, setProducts] = useState(initialProducts);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [tagText, setTagText] = useState("");
  const [imageText, setImageText] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");

  function open(product?: AdminProduct) {
    setDraft(product ? { ...product } : { ...blank });
    setTagText(product?.tags?.join(", ") ?? "");
    setImageText(product?.images?.join("\n") ?? "");
    setMessage("");
  }
  async function authorize() {
    if (!writesEnabled) throw new Error("正式寫入尚未啟用。");
    const client = createSupabaseBrowserClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) throw new Error("登入已失效，請重新登入。");
    const { data } = await client.from("admin_users").select("role").eq("user_id",user.id).maybeSingle();
    if (data?.role !== "admin") throw new Error("沒有管理員權限。");
    return client;
  }
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft || busy) return;
    if (!draft.name?.trim() || !draft.ip?.trim() || !draft.category?.trim()) {
      setMessage("商品名稱、作品及商品種類為必填。"); return;
    }
    if (!Number.isSafeInteger(draft.price) || Number(draft.price) < 0) {
      setMessage("售價必須為非負整數。"); return;
    }
    const url = draft.myship_url?.trim() || "";
    if (url && !validMyship(url)) { setMessage("請輸入正確的 7-ELEVEN 賣貨便 HTTPS 網址。"); return; }
    const images = imageText.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if (images.some(x=>!validHttps(x))) { setMessage("圖片網址必須使用 HTTPS。"); return; }
    const payload = { name:draft.name.trim(),ip:draft.ip.trim(),category:draft.category.trim(),price:draft.price,status:draft.status,source_type:draft.source_type?.trim()||null,region:draft.region?.trim()||null,channel:draft.channel?.trim()||null,description:draft.description?.trim()||null,tags:tagText.split(/[,，]/).map(x=>x.trim()).filter(Boolean),images,myship_url:url||null,featured:Boolean(draft.featured),published:Boolean(draft.published) };
    setBusy(true); setMessage("");
    try {
      const client = await authorize();
      const request = draft.id ? client.from("products").update(payload).eq("id",draft.id) : client.from("products").insert(payload);
      const { data, error } = await request.select("*").single();
      if(error || !data) throw new Error("儲存失敗，請確認管理員寫入與讀取權限。");
      const saved = data as AdminProduct;
      setProducts(previous => [saved,...previous.filter(p=>p.id!==saved.id)].sort((a,b)=>b.id-a.id));
      setDraft(null); setMessage("商品已儲存。");
    } catch (error) { setMessage(error instanceof Error ? error.message : "儲存失敗。"); }
    finally { setBusy(false); }
  }
  async function upload(files: FileList | null) {
    if (!files?.length || busy || !draft) return;
    const allowed: Record<string,string> = {"image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
    if (Array.from(files).some(f=>!allowed[f.type] || f.size>5*1024*1024)) { setMessage("僅接受 5 MB 以內的 JPG、PNG、WebP 圖片。"); return; }
    setBusy(true); setMessage("");
    try {
      const client = await authorize();
      for (const file of Array.from(files)) {
        const path = "admin/" + crypto.randomUUID() + "." + allowed[file.type];
        const { error } = await client.storage.from("product-images").upload(path,file,{ upsert:false,contentType:file.type });
        if (error) throw new Error("圖片上傳失敗，請確認儲存空間管理員權限。");
        const { data } = client.storage.from("product-images").getPublicUrl(path);
        setImageText(previous=>[previous.trim(),data.publicUrl].filter(Boolean).join("\n"));
      }
      setMessage("圖片已上傳至圖庫，請按儲存商品以更新商品圖片。");
    } catch(error) { setMessage(error instanceof Error?error.message:"圖片上傳失敗。"); }
    finally { setBusy(false); }
  }
  const fields = [["name","商品名稱"],["ip","作品／IP"],["category","商品種類"],["source_type","商品類型"],["region","來源產地"],["channel","來源通路"]] as const;
  return <>
    {!writesEnabled && <p className="admin-muted mt-4 text-sm">目前是測試分支，正式資料庫寫入及圖片上傳尚未啟用。</p>}
    {message && <p role="status" className="admin-card mt-4 rounded-xl p-3 text-sm">{message}</p>}
    <div className="admin-card mt-6 rounded-[22px] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input aria-label="篩選商品" placeholder="搜尋商品" value={query} onChange={e=>setQuery(e.target.value)} className="admin-input max-w-sm rounded-xl px-3 py-2.5 text-sm" />
        <button onClick={()=>open()} className="admin-button rounded-xl px-4 py-2.5 text-sm font-bold">新增商品</button>
      </div>
      <div className="mt-5 overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead><tr className="admin-muted"><th className="p-2">商品名稱</th><th className="p-2">作品</th><th className="p-2">售價</th><th className="p-2">上架狀態</th><th className="p-2">操作</th></tr></thead>
          <tbody>{products.filter(p=>[p.name,p.ip,p.category].join(" ").toLowerCase().includes(query.trim().toLowerCase())).map(p=><tr key={p.id} className="border-t theme-border"><td className="p-2">{p.name}</td><td className="p-2">{p.ip}</td><td className="p-2">NT$ {p.price?.toLocaleString("zh-TW")}</td><td className="p-2">{p.published?"已上架":"未上架"}</td><td className="p-2"><button onClick={()=>open(p)} className="admin-link font-bold">編輯</button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
    {draft && <form onSubmit={save} className="admin-card mt-6 rounded-[22px] p-5 md:p-6">
      <h2 className="text-xl font-black">{draft.id?"編輯商品":"新增商品"}</h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {fields.map(([key,label])=><label key={key} className="text-sm font-bold">{label}<input className={inputClass} required={["name","ip","category"].includes(key)} value={draft[key]??""} onChange={e=>setDraft({...draft,[key]:e.target.value})}/></label>)}
        <label className="text-sm font-bold">售價（NT$）<input type="number" min="0" step="1" required value={draft.price??""} className={inputClass} onChange={e=>setDraft({...draft,price:e.target.value===""?null:Number(e.target.value)})}/></label>
        <label className="text-sm font-bold">商品狀態<select value={draft.status??""} onChange={e=>setDraft({...draft,status:e.target.value})} className={inputClass}>{[...new Set([draft.status??"","現貨","預購","缺貨","售完"])].map(v=><option key={v} value={v}>{v||"未設定"}</option>)}</select></label>
        <label className="text-sm font-bold sm:col-span-2">關鍵字（逗號分隔）<input className={inputClass} value={tagText} onChange={e=>setTagText(e.target.value)}/></label>
        <label className="text-sm font-bold sm:col-span-2">商品說明<textarea className={inputClass} value={draft.description??""} rows={4} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
        <label className="text-sm font-bold sm:col-span-2">賣貨便購買連結<input type="url" className={inputClass} value={draft.myship_url??""} onChange={e=>setDraft({...draft,myship_url:e.target.value})}/></label>
        <label className="text-sm font-bold sm:col-span-2">商品圖片網址（每行一張）<textarea rows={4} className={inputClass} value={imageText} onChange={e=>setImageText(e.target.value)}/></label>
        <label className="text-sm font-bold sm:col-span-2">上傳商品圖片（JPG、PNG、WebP；每張 5 MB）<input type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={!writesEnabled||busy} className={inputClass} onChange={e=>void upload(e.target.files)}/></label>
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={Boolean(draft.featured)} onChange={e=>setDraft({...draft,featured:e.target.checked})}/>設為熱門商品</label>
        <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={Boolean(draft.published)} onChange={e=>setDraft({...draft,published:e.target.checked})}/>上架商品</label>
      </div>
      <div className="mt-6 flex justify-end gap-3"><button type="button" disabled={busy} onClick={()=>setDraft(null)} className="admin-link px-4 py-2.5 text-sm font-bold">取消</button><button type="submit" disabled={busy||!writesEnabled} className="admin-button rounded-xl px-4 py-2.5 text-sm font-bold disabled:opacity-50">{busy?"處理中…":"儲存商品"}</button></div>
    </form>}
  </>;
}
