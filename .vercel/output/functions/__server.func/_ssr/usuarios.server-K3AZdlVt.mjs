import { supabaseAdmin } from "./client.server-DV608Anp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usuarios.server-K3AZdlVt.js
var OWNER_EMAIL = "crisamo1203@gmail.com";
async function assertAdmin(userId) {
	const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin");
	if (!data?.length) throw new Error("Solo administradores");
}
async function setRole(userId, role) {
	await supabaseAdmin.from("user_roles").delete().eq("user_id", userId);
	const { error } = await supabaseAdmin.from("user_roles").insert({
		user_id: userId,
		role
	});
	if (error) throw new Error(error.message);
}
//#endregion
export { OWNER_EMAIL, assertAdmin, setRole };
