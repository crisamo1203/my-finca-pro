import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { useRole, useSyncStatus, useTheme } from "./finca-CuCVpoXj.mjs";
import { Beef, LayoutDashboard, LogOut, Menu, Milk, Moon, RefreshCw, ShoppingCart, Sun, TrendingUp, Users, Wallet, Wifi, WifiOff } from "../_libs/lucide-react3.mjs";
import { Syringe } from "../_libs/lucide-react7.mjs";
import { X } from "../_libs/lucide-react8.mjs";
import { Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { Link } from "../_libs/@tanstack/react-router+[6...].mjs";
import { useNavigate } from "../_libs/tanstack__react-router.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/route-De92AfPo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var nav = [
	{
		to: "/dashboard",
		label: "Gerencia",
		icon: LayoutDashboard
	},
	{
		to: "/inventario",
		label: "Inventario",
		icon: Beef
	},
	{
		to: "/usuarios",
		label: "Usuarios",
		icon: Users,
		admin: true
	},
	{
		to: "/ventas",
		label: "Ventas",
		icon: ShoppingCart,
		admin: true
	},
	{
		to: "/produccion",
		label: "Producción",
		icon: Milk
	},
	{
		to: "/ceba",
		label: "Ceba (GMD)",
		icon: TrendingUp
	},
	{
		to: "/sanidad",
		label: "Sanidad",
		icon: Syringe
	},
	{
		to: "/gastos",
		label: "Gastos",
		icon: Wallet,
		admin: true
	}
];
function Shell() {
	const { data: me } = useRole();
	const { dark, toggle } = useTheme();
	const { online, pendingCount, syncing, syncNow } = useSyncStatus();
	const [open, setOpen] = (0, import_react.useState)(false);
	const qc = useQueryClient();
	const navigate = useNavigate();
	async function handleManualSync() {
		await syncNow();
		await qc.invalidateQueries();
	}
	async function signOut() {
		await qc.cancelQueries();
		qc.clear();
		await supabase.auth.signOut();
		navigate({
			to: "/login",
			search: { next: "/dashboard" },
			replace: true
		});
	}
	const items = nav.filter((n) => !("admin" in n && n.admin) || me?.role === "admin");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground md:flex",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex items-center justify-between border-b border-sidebar-border bg-sidebar p-3 md:hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-lg font-bold text-primary",
					children: "MyFinca_Pro"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					"aria-label": "Menú",
					onClick: () => setOpen(!open),
					className: "rounded-md p-2 hover:bg-sidebar-accent",
					children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: `${open ? "block" : "hidden"} border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:w-64 md:flex-col`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hidden p-5 text-xl font-bold text-primary md:block",
						children: "MyFinca_Pro"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-3 mb-2 rounded-lg border border-border bg-muted/60 px-3 py-2 text-xs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1.5 font-medium",
								children: [online ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wifi, { className: "h-3.5 w-3.5 text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WifiOff, { className: "h-3.5 w-3.5 text-destructive" }), online ? "En línea" : "Sin conexión"]
							}), pendingCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								title: "Sincronizar pendientes",
								onClick: () => void handleManualSync(),
								disabled: !online || syncing,
								className: "flex items-center gap-1 rounded bg-primary/15 px-2 py-0.5 font-medium text-primary disabled:opacity-50",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: `h-3 w-3 ${syncing ? "animate-spin" : ""}` }), syncing ? "Subiendo..." : `${pendingCount} pend.`]
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex-1 space-y-1 p-3",
						children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: n.to,
							onClick: () => setOpen(false),
							className: "finca-surface flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium hover:bg-sidebar-accent",
							activeProps: { className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(n.icon, { className: "h-5 w-5" }),
								" ",
								n.label
							]
						}, n.to))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 border-t border-sidebar-border p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "truncate px-2 text-xs text-muted-foreground",
								children: [
									me?.email,
									" · ",
									me?.role === "admin" ? "Administrador" : "Cliente"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: toggle,
								className: "finca-surface flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-sidebar-accent",
								children: [
									dark ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sun, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Moon, { className: "h-5 w-5" }),
									" ",
									dark ? "Modo claro" : "Modo oscuro"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: signOut,
								className: "finca-surface flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-sidebar-accent",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "h-5 w-5" }), " Cerrar sesión"]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "finca-page flex-1 p-4 md:p-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			})
		]
	});
}
//#endregion
export { Shell as component };
