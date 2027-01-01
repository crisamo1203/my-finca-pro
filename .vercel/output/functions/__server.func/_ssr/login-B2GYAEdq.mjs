import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useNavigate } from "../_libs/tanstack__react-router.mjs";
import { Route } from "./login-DpePlcnH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-B2GYAEdq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const { next } = Route.useSearch();
	const navigate = useNavigate();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let active = true;
		supabase.auth.getSession().then(({ data }) => {
			if (active && data.session) navigate({
				href: next,
				replace: true
			});
		});
		return () => {
			active = false;
		};
	}, [navigate, next]);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setMsg(null);
		const { error } = await supabase.auth.signInWithPassword({
			email,
			password
		});
		setBusy(false);
		if (error) return setMsg("Correo o contraseña incorrectos, o cuenta desactivada.");
		window.location.href = next;
	}
	async function forgot() {
		if (!email) return setMsg("Escribe tu correo primero.");
		await supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" });
		setMsg("Si la cuenta existe, te enviamos un enlace para cambiar la contraseña.");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-screen items-center justify-center bg-background p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm space-y-4 rounded-xl border border-border bg-card p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-semibold text-foreground",
					children: "Iniciar sesión"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-md border border-input bg-background px-3 py-2",
							type: "email",
							placeholder: "Correo",
							value: email,
							onChange: (e) => setEmail(e.target.value),
							required: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "w-full rounded-md border border-input bg-background px-3 py-2",
							type: "password",
							placeholder: "Contraseña",
							value: password,
							onChange: (e) => setPassword(e.target.value),
							required: true,
							minLength: 6
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: busy,
							className: "w-full rounded-md bg-primary px-3 py-2 text-primary-foreground",
							children: "Entrar"
						})
					]
				}),
				msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-muted-foreground",
					children: msg
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: forgot,
					className: "text-sm text-muted-foreground underline",
					children: "¿Olvidaste tu contraseña?"
				})
			]
		})
	});
}
//#endregion
export { Login as component };
