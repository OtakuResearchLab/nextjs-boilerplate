"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function logout() {
    setBusy(true);
    setFailed(false);
    const { error } = await createSupabaseBrowserClient().auth.signOut({ scope: "local" });
    if (error) {
      setFailed(true);
      setBusy(false);
      return;
    }
    router.replace("/admin/login");
    router.refresh();
  }
  return <div className="text-right"><button type="button" disabled={busy} onClick={logout} className="admin-link text-sm font-bold">{busy ? "登出中…" : "登出"}</button>{failed && <p role="alert" className="text-xs text-red-500">登出失敗，請再試一次。</p>}</div>;
}
