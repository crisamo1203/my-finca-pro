import { TSS_SERVER_FUNCTION, createServerFn } from "./createServerFn-DxHZmYD8.mjs";
import { requireSupabaseAuth } from "./auth-middleware-Dn4NwWZf.mjs";
import { booleanType, enumType, objectType, stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usuarios.functions-DVatDWrQ.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var roleSchema = enumType(["admin", "cliente"]);
var listUsuarios_createServerFn_handler = createServerRpc({
	id: "fa8b018d25091808e4557cd85750b8f301c3f468d03885c39366e0201ab2cad4",
	name: "listUsuarios",
	filename: "src/lib/usuarios.functions.ts"
}, (opts) => listUsuarios.__executeServer(opts));
var listUsuarios = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(listUsuarios_createServerFn_handler, async ({ context }) => {
	const { supabaseAdmin } = await import("./client.server-DV608Anp.mjs");
	const { assertAdmin } = await import("./usuarios.server-K3AZdlVt.mjs");
	await assertAdmin(context.userId);
	const { data, error } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1e3 });
	if (error) throw new Error(error.message);
	const { data: roles } = await supabaseAdmin.from("user_roles").select("user_id, role");
	return data.users.map((u) => {
		const rs = (roles ?? []).filter((r) => r.user_id === u.id).map((r) => r.role);
		return {
			id: u.id,
			email: u.email ?? "",
			role: rs.includes("admin") ? "admin" : rs.length ? "cliente" : "sin rol",
			activo: !u.banned_until || new Date(u.banned_until) < /* @__PURE__ */ new Date(),
			ultimo: u.last_sign_in_at ?? null
		};
	});
});
var crearUsuario_createServerFn_handler = createServerRpc({
	id: "0876212237d4bed08a8f0807a52d21bcb297c7988e5d89e92b918f2418db2682",
	name: "crearUsuario",
	filename: "src/lib/usuarios.functions.ts"
}, (opts) => crearUsuario.__executeServer(opts));
var crearUsuario = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	email: stringType().email(),
	password: stringType().min(8),
	role: roleSchema
}).parse(d)).handler(crearUsuario_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-DV608Anp.mjs");
	const { assertAdmin, setRole } = await import("./usuarios.server-K3AZdlVt.mjs");
	await assertAdmin(context.userId);
	const { data: c, error } = await supabaseAdmin.auth.admin.createUser({
		email: data.email,
		password: data.password,
		email_confirm: true
	});
	if (error) return { error: error.message };
	await setRole(c.user.id, data.role);
	return { error: null };
});
var editarUsuario_createServerFn_handler = createServerRpc({
	id: "2e7d4de4d12e3a489f09a715dae30130e6bbefb367da9168dbad787a1b99e177",
	name: "editarUsuario",
	filename: "src/lib/usuarios.functions.ts"
}, (opts) => editarUsuario.__executeServer(opts));
var editarUsuario = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	role: roleSchema.optional(),
	password: stringType().min(8).optional(),
	activo: booleanType().optional()
}).parse(d)).handler(editarUsuario_createServerFn_handler, async ({ data, context }) => {
	const { supabaseAdmin } = await import("./client.server-DV608Anp.mjs");
	const { assertAdmin, setRole } = await import("./usuarios.server-K3AZdlVt.mjs");
	await assertAdmin(context.userId);
	if (data.id === context.userId && (data.activo === false || data.role === "cliente")) return { error: "No puedes desactivarte ni quitarte el rol de administrador." };
	const attrs = {};
	if (data.password) attrs.password = data.password;
	if (data.activo !== void 0) attrs.ban_duration = data.activo ? "none" : "876000h";
	if (Object.keys(attrs).length) {
		const { error } = await supabaseAdmin.auth.admin.updateUserById(data.id, attrs);
		if (error) return { error: error.message };
	}
	if (data.role) await setRole(data.id, data.role);
	return { error: null };
});
//#endregion
export { crearUsuario_createServerFn_handler, editarUsuario_createServerFn_handler, listUsuarios_createServerFn_handler };
