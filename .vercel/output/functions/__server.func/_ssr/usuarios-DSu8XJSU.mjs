import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQuery } from "../_libs/tanstack__react-query.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { useMutation } from "../_libs/tanstack__react-query3.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { ShieldAlert, UserPlus } from "../_libs/lucide-react6.mjs";
import { FieldBox } from "./FieldBox-BZUd5G9o.mjs";
import { TSS_SERVER_FUNCTION, createServerFn } from "./createServerFn-DxHZmYD8.mjs";
import { getServerFnById } from "../__23tanstack-start-server-fn-resolver-D3y5cvHD.mjs";
import { requireSupabaseAuth } from "./auth-middleware-Dn4NwWZf.mjs";
import { booleanType, enumType, objectType, stringType } from "../_libs/zod.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/usuarios-DSu8XJSU.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var roleSchema = enumType(["admin", "cliente"]);
var listUsuarios = createServerFn({ method: "GET" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("fa8b018d25091808e4557cd85750b8f301c3f468d03885c39366e0201ab2cad4"));
var crearUsuario = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	email: stringType().email(),
	password: stringType().min(8),
	role: roleSchema
}).parse(d)).handler(createSsrRpc("0876212237d4bed08a8f0807a52d21bcb297c7988e5d89e92b918f2418db2682"));
var editarUsuario = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((d) => objectType({
	id: stringType().uuid(),
	role: roleSchema.optional(),
	password: stringType().min(8).optional(),
	activo: booleanType().optional()
}).parse(d)).handler(createSsrRpc("2e7d4de4d12e3a489f09a715dae30130e6bbefb367da9168dbad787a1b99e177"));
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
async function getAuthHeaders() {
	const { data: { session } } = await supabase.auth.getSession();
	if (!session?.access_token) throw new Error("Sesión no encontrada. Vuelve a iniciar sesión.");
	return { Authorization: `Bearer ${session.access_token}` };
}
function UsuariosPage() {
	const qc = useQueryClient();
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [role, setRole] = (0, import_react.useState)("cliente");
	const [newPasswords, setNewPasswords] = (0, import_react.useState)({});
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const usuariosQuery = useQuery({
		queryKey: ["admin-usuarios"],
		queryFn: async () => {
			return await listUsuarios({ headers: await getAuthHeaders() });
		}
	});
	const createMutation = useMutation({
		mutationFn: async () => {
			const res = await crearUsuario({
				headers: await getAuthHeaders(),
				data: {
					email: email.trim(),
					password,
					role
				}
			});
			if (res?.error) throw new Error(res.error);
		},
		onSuccess: async () => {
			setErr(null);
			setMsg("Usuario creado correctamente.");
			setEmail("");
			setPassword("");
			setRole("cliente");
			await qc.invalidateQueries({ queryKey: ["admin-usuarios"] });
		},
		onError: (e) => {
			setMsg(null);
			setErr(e instanceof Error ? e.message : "No se pudo crear el usuario.");
		}
	});
	const editMutation = useMutation({
		mutationFn: async (payload) => {
			const res = await editarUsuario({
				headers: await getAuthHeaders(),
				data: payload
			});
			if (res?.error) throw new Error(res.error);
		},
		onSuccess: async (_, vars) => {
			setErr(null);
			setMsg("Usuario actualizado correctamente.");
			if (vars.password) setNewPasswords((prev) => ({
				...prev,
				[vars.id]: ""
			}));
			await qc.invalidateQueries({ queryKey: ["admin-usuarios"] });
		},
		onError: (e) => {
			setMsg(null);
			setErr(e instanceof Error ? e.message : "No se pudo actualizar el usuario.");
		}
	});
	function handleCreate(e) {
		e.preventDefault();
		setMsg(null);
		setErr(null);
		createMutation.mutate();
	}
	const queryError = usuariosQuery.error instanceof Error ? usuariosQuery.error.message : usuariosQuery.isError ? "Error al cargar usuarios." : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Usuarios y permisos"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Crea cuentas, asigna roles de administrador o cliente y gestiona el acceso."
			})] }),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
						" ",
						msg
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setMsg(null),
					className: "text-xs underline",
					children: "Ocultar"
				})]
			}),
			(err || queryError) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldAlert, { className: "h-4 w-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: err ?? queryError })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: handleCreate,
				className: "finca-surface grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2 sm:col-span-2 lg:col-span-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserPlus, { className: "h-4 w-4 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-base font-semibold",
							children: "Nuevo usuario"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Correo electrónico",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "email",
							required: true,
							value: email,
							onChange: (e) => setEmail(e.target.value),
							placeholder: "correo@ejemplo.com",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Contraseña inicial",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "password",
							required: true,
							minLength: 8,
							value: password,
							onChange: (e) => setPassword(e.target.value),
							placeholder: "Mínimo 8 caracteres",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Rol",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: role,
							onChange: (e) => setRole(e.target.value),
							className: field,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "cliente",
								children: "Cliente"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "admin",
								children: "Administrador"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: createMutation.isPending,
							className: "w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50",
							children: createMutation.isPending ? "Creando..." : "Crear usuario"
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "finca-surface overflow-x-auto rounded-xl border border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted text-left text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Correo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Rol"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Estado"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Último acceso"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Nueva clave"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Acciones"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [
						usuariosQuery.isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "p-6 text-center text-muted-foreground",
							children: "Cargando usuarios..."
						}) }),
						!usuariosQuery.isLoading && (usuariosQuery.data ?? []).map((u) => {
							const currentRole = u.role === "admin" ? "admin" : "cliente";
							const draftPass = newPasswords[u.id] ?? "";
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-border",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2.5 font-medium",
										children: u.email
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											value: currentRole,
											disabled: editMutation.isPending,
											onChange: (e) => editMutation.mutate({
												id: u.id,
												role: e.target.value
											}),
											className: "rounded-md border border-input bg-background px-2 py-1 text-xs",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "cliente",
												children: "cliente"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "admin",
												children: "admin"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `inline-block rounded-full px-2 py-0.5 text-xs font-medium ${u.activo ? "bg-primary/15 text-primary" : "bg-destructive/15 text-destructive"}`,
											children: u.activo ? "Activo" : "Suspendido"
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2 text-xs text-muted-foreground",
										children: u.ultimo ? new Date(u.ultimo).toLocaleString("es-CO") : "Nunca"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center gap-1.5",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "password",
												minLength: 8,
												value: draftPass,
												onChange: (e) => setNewPasswords((prev) => ({
													...prev,
													[u.id]: e.target.value
												})),
												placeholder: "8+ chars",
												className: "w-28 rounded-md border border-input bg-background px-2 py-1 text-xs"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												disabled: draftPass.length < 8 || editMutation.isPending,
												onClick: () => editMutation.mutate({
													id: u.id,
													password: draftPass
												}),
												className: "rounded-md border border-input px-2 py-1 text-xs hover:bg-muted disabled:opacity-40",
												children: "Clave"
											})]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											disabled: editMutation.isPending,
											onClick: () => editMutation.mutate({
												id: u.id,
												activo: !u.activo
											}),
											className: "rounded-md border border-input px-2.5 py-1 text-xs hover:bg-muted disabled:opacity-50",
											children: u.activo ? "Suspender" : "Activar"
										})
									})
								]
							}, u.id);
						}),
						!usuariosQuery.isLoading && (usuariosQuery.data ?? []).length === 0 && !queryError && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 6,
							className: "p-6 text-center text-muted-foreground",
							children: "No hay usuarios para mostrar."
						}) })
					] })]
				})
			})
		]
	});
}
//#endregion
export { UsuariosPage as component };
