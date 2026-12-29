import "server-only";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "./server";

export async function requireAdmin() {
  const supabase = await createSupabaseServerClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/admin/login");
  const { data: adminUser, error: roleError } = await supabase
    .from("admin_users").select("role").eq("user_id", user.id).maybeSingle();
  if (roleError || adminUser?.role !== "admin") redirect("/admin");
  return { supabase, user };
}
