"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Account = { signedIn: boolean; admin: boolean };
const anonymous: Account = { signedIn: false, admin: false };

export default function AccountControl({ onAdminChange }: { onAdminChange: (admin: boolean) => void }) {
  const router = useRouter();
  const [account, setAccount] = useState<Account>(anonymous);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let active = true;
    let generation = 0;
    let timer: ReturnType<typeof setTimeout>;
    function publish(next: Account) {
      if (!active) return;
      setAccount(next);
      onAdminChange(next.admin);
      if (!next.signedIn) setOpen(false);
    }
    async function refresh() {
      const attempt = ++generation;
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (!active || attempt !== generation) return;
        if (error || !user) { publish(anonymous); return; }
        const { data, error: roleError } = await supabase.from("admin_users")
          .select("role").eq("user_id", user.id).maybeSingle();
        if (!active || attempt !== generation) return;
        publish({ signedIn: true, admin: !roleError && data?.role === "admin" });
      } catch {
        if (active && attempt === generation) publish(anonymous);
      }
    }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        ++generation;
        clearTimeout(timer);
        publish(anonymous);
        return;
      }
      clearTimeout(timer);
      timer = setTimeout(() => { void refresh(); }, 0);
    });
    void refresh();
    function onFocus() { void refresh(); }
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
      window.removeEventListener("focus", onFocus);
    };
  }, [onAdminChange]);

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  }, []);

  async function logout() {
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut({ scope: "local" });
      if (error) { setFailed(true); return; }
      setAccount(anonymous);
      onAdminChange(false);
      setOpen(false);
      router.refresh();
    } catch { setFailed(true); }
    finally { setBusy(false); }
  }

  const buttonClass = "flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-[#ccd4da] bg-white px-3 text-sm font-bold text-[#60798c] transition hover:bg-[#f1f3f4]";
  const person = <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/></svg>;

  if (!account.signedIn) {
    return <Link href="/login" aria-label="登入" title="登入" className={buttonClass}>{person}<span className="hidden sm:inline">登入</span></Link>;
  }
  return <div className="relative shrink-0">
    <button type="button" aria-label={account.admin ? "管理員已登入" : "已登入"} title="已登入" aria-expanded={open} aria-controls="account-menu" onClick={() => setOpen(!open)} className={buttonClass}>
      {person}<span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-500"/><span className="hidden sm:inline">已登入</span>
    </button>
    {open && <div id="account-menu" className="absolute right-0 top-full mt-2 w-48 rounded-[22px] border border-[#dedbd5] bg-white p-3 shadow-xl">
      <p className="px-3 py-2 text-xs text-[#647785]">{account.admin ? "管理員已登入" : "已登入"}</p>
      {account.admin && <Link href="/admin" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#526b7d] hover:bg-[#eef3f6]">管理後台</Link>}
      <button type="button" onClick={logout} disabled={busy} className="w-full rounded-xl px-3 py-2.5 text-left text-sm font-medium text-[#526b7d] hover:bg-[#eef3f6]">{busy ? "登出中…" : "登出"}</button>
      {failed && <p role="alert" className="px-3 text-xs text-red-500">登出失敗，請重試。</p>}
    </div>}
  </div>;
}
