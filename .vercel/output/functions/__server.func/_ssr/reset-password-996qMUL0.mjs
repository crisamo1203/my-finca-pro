import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-996qMUL0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Reset() {
	const [password, setPassword] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)(null);
	async function submit(e) {
		e.preventDefault();
		const { error } = await supabase.auth.updateUser({ password });
		if (error) return setMsg(error.message);
		window.location.href = "/dashboard";
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-background p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: submit,
			className: "w-full max-w-sm space-y-3 rounded-xl border border-border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold",
					children: "Crea tu contraseña"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "w-full rounded-md border border-input bg-background px-3 py-2",
					type: "password",
					placeholder: "Nueva contraseña",
					minLength: 8,
					required: true,
					value: password,
					onChange: (e) => setPassword(e.target.value)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "w-full rounded-md bg-primary px-3 py-2 text-primary-foreground",
					children: "Guardar"
				}),
				msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-destructive",
					children: msg
				})
			]
		})
	});
}
//#endregion
export { Reset as component };
