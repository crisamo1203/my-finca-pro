import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const OWNER_EMAIL = "crisamo1203@gmail.com";

export async function assertAdmin(userId: string) {
  const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin");
  if (!data?.length) throw new Error("Solo administradores");
}

export async function setRole(userId: string, role: "admin" | "cliente") {
  await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
  const { error } = await supabaseAdmin.from("user_roles").insert({ user_id: userId, role });
  if (error) throw new Error(error.message);
}
