import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const roleSchema = z.enum(["admin", "cliente"]);

export const listUsuarios = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { assertAdmin } = await import("./usuarios.server");
    await assertAdmin(context.userId);
    const { data, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw new Error(error.message);
    const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role");
    return data.users.map((u) => {
      const rs = (roles ?? []).filter((r) => r.user_id === u.id).map((r) => r.role);
      return {
        id: u.id,
        email: u.email ?? "",
        role: rs.includes("admin") ? "admin" : rs.length ? "cliente" : "sin rol",
        activo: !u.banned_until || new Date(u.banned_until) < new Date(),
        ultimo: u.last_sign_in_at ?? null,
      };
    });
  });

export const crearUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ email: z.string().email(), password: z.string().min(8), role: roleSchema }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { assertAdmin, setRole } = await import("./usuarios.server");
    await assertAdmin(context.userId);
    const { data: c, error } = await supabaseAdmin.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true });
    if (error) return { error: error.message };
    await setRole(c.user.id, data.role);
    return { error: null };
  });

export const editarUsuario = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({ id: z.string().uuid(), role: roleSchema.optional(), password: z.string().min(8).optional(), activo: z.boolean().optional() }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { assertAdmin, setRole } = await import("./usuarios.server");
    await assertAdmin(context.userId);
    if (data.id === context.userId && (data.activo === false || data.role === "cliente"))
      return { error: "No puedes desactivarte ni quitarte el rol de administrador." };
    const attrs: { password?: string; ban_duration?: string } = {};
    if (data.password) attrs.password = data.password;
    if (data.activo !== undefined) attrs.ban_duration = data.activo ? "none" : "876000h";
    if (Object.keys(attrs).length) {
      const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, attrs);
      if (error) return { error: error.message };
    }
    if (data.role) await setRole(data.id, data.role);
    return { error: null };
  });

