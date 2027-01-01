import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { QueryClientProvider } from "../_libs/tanstack__react-query2.mjs";
import { QueryClient } from "../_libs/tanstack__query-core4.mjs";
import { Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { redirect } from "../_libs/tanstack__router-core.mjs";
import { useRouter } from "../_libs/@tanstack/react-router+[4...].mjs";
import { Link } from "../_libs/@tanstack/react-router+[6...].mjs";
import { HeadContent, Scripts, createRouter } from "../_libs/@tanstack/react-router+[7...].mjs";
import { createFileRoute, createRootRouteWithContext, lazyRouteComponent } from "../_libs/@tanstack/react-router+[8...].mjs";
import { Route as Route$13 } from "./login-DpePlcnH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-BNhe5dyA.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-CPDlHzMb.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const message = error instanceof Response ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}` : error instanceof Error ? error.message : String(error);
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message,
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$12 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "MyFinca_Pro" },
			{
				name: "description",
				content: "Gestión ganadera y agrícola"
			},
			{
				name: "author",
				content: "Lovable"
			},
			{
				property: "og:title",
				content: "MyFinca_Pro"
			},
			{
				property: "og:description",
				content: "Gestión ganadera y agrícola"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "twitter:site",
				content: "@Lovable"
			}
		],
		links: [{
			rel: "stylesheet",
			href: styles_default
		}, {
			rel: "icon",
			href: "/favicon.ico",
			type: "image/x-icon"
		}]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$12.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
	});
}
var $$splitComponentImporter$10 = () => import("./routes-D_DwfArI.mjs");
var Route$11 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "MyFinca_Pro — Gestión ganadera y agrícola" },
		{
			name: "description",
			content: "Controla tu ganado, producción, sanidad y finanzas desde el campo."
		},
		{
			property: "og:title",
			content: "MyFinca_Pro — Gestión ganadera y agrícola"
		},
		{
			property: "og:description",
			content: "Controla tu ganado, producción, sanidad y finanzas desde el campo."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$10, "component")
});
var $$splitComponentImporter$9 = () => import("./route-De92AfPo.mjs");
var Route$10 = createFileRoute("/_authenticated")({
	ssr: false,
	beforeLoad: async () => {
		const { data, error } = await supabase.auth.getUser();
		if (error || !data.user) throw redirect({
			to: "/login",
			search: { next: "/dashboard" }
		});
		return { user: data.user };
	},
	component: lazyRouteComponent($$splitComponentImporter$9, "component")
});
var $$splitComponentImporter$8 = () => import("./reset-password-996qMUL0.mjs");
var Route$9 = createFileRoute("/reset-password")({
	ssr: false,
	head: () => ({ meta: [{ title: "Nueva contraseña — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$8, "component")
});
var $$splitComponentImporter$7 = () => import("./ceba-C5UIZHWb.mjs");
var Route$8 = createFileRoute("/_authenticated/ceba")({
	head: () => ({ meta: [{ title: "Ceba y GMD — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$7, "component")
});
var $$splitComponentImporter$6 = () => import("./dashboard-CUVITEdH.mjs");
var Route$7 = createFileRoute("/_authenticated/dashboard")({
	head: () => ({ meta: [{ title: "Gerencia — MyFinca_Pro" }, {
		name: "description",
		content: "Métricas de tu finca."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$6, "component")
});
var $$splitComponentImporter$5 = () => import("./gastos-DF971Lu0.mjs");
var Route$6 = createFileRoute("/_authenticated/gastos")({
	head: () => ({ meta: [{ title: "Gastos — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$5, "component")
});
var $$splitComponentImporter$4 = () => import("./inventario-DkmlgOjH.mjs");
var Route$5 = createFileRoute("/_authenticated/inventario")({
	head: () => ({ meta: [{ title: "Inventario — MyFinca_Pro" }, {
		name: "description",
		content: "Inventario de ganado y lotes."
	}] }),
	component: lazyRouteComponent($$splitComponentImporter$4, "component")
});
var $$splitComponentImporter$3 = () => import("./produccion-U7nujIUs.mjs");
var Route$4 = createFileRoute("/_authenticated/produccion")({
	head: () => ({ meta: [{ title: "Producción — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./sanidad-BjA8cQ51.mjs");
var Route$3 = createFileRoute("/_authenticated/sanidad")({
	head: () => ({ meta: [{ title: "Sanidad — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./usuarios-DSu8XJSU.mjs");
var Route$2 = createFileRoute("/_authenticated/usuarios")({
	head: () => ({ meta: [{ title: "Usuarios — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var $$splitComponentImporter = () => import("./ventas-DUOcO0CO.mjs");
var Route$1 = createFileRoute("/_authenticated/ventas")({
	head: () => ({ meta: [{ title: "Ventas — MyFinca_Pro" }] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
var Route = createFileRoute("/api/public/invite-owner")({ server: { handlers: { POST: async ({ request }) => {
	const expectedSecret = process.env["INVITE_OWNER_SECRET"];
	if (expectedSecret) {
		if (request.headers.get("x-invite-secret") !== expectedSecret) return Response.json({ error: "Unauthorized" }, { status: 401 });
	}
	const { supabaseAdmin } = await import("./client.server-DV608Anp.mjs");
	const { OWNER_EMAIL } = await import("./usuarios.server-K3AZdlVt.mjs");
	const { data: list } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1e3 });
	if (list?.users.some((u) => u.email?.toLowerCase() === OWNER_EMAIL)) return Response.json({ sent: false });
	const origin = new URL(request.url).origin;
	const { error } = await supabaseAdmin.auth.admin.inviteUserByEmail(OWNER_EMAIL, { redirectTo: origin + "/reset-password" });
	return Response.json({ sent: !error });
} } } });
var IndexRoute = Route$11.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$12
});
var AuthenticatedRouteRoute = Route$10.update({
	id: "/_authenticated",
	getParentRoute: () => Route$12
});
var LoginRoute = Route$13.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$12
});
var ResetPasswordRoute = Route$9.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$12
});
var AuthenticatedCebaRoute = Route$8.update({
	id: "/ceba",
	path: "/ceba",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedDashboardRoute = Route$7.update({
	id: "/dashboard",
	path: "/dashboard",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedGastosRoute = Route$6.update({
	id: "/gastos",
	path: "/gastos",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedInventarioRoute = Route$5.update({
	id: "/inventario",
	path: "/inventario",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedProduccionRoute = Route$4.update({
	id: "/produccion",
	path: "/produccion",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedSanidadRoute = Route$3.update({
	id: "/sanidad",
	path: "/sanidad",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedUsuariosRoute = Route$2.update({
	id: "/usuarios",
	path: "/usuarios",
	getParentRoute: () => AuthenticatedRouteRoute
});
var AuthenticatedVentasRoute = Route$1.update({
	id: "/ventas",
	path: "/ventas",
	getParentRoute: () => AuthenticatedRouteRoute
});
var ApiPublicInviteOwnerRoute = Route.update({
	id: "/api/public/invite-owner",
	path: "/api/public/invite-owner",
	getParentRoute: () => Route$12
});
var AuthenticatedRouteRouteChildren = {
	AuthenticatedCebaRoute,
	AuthenticatedDashboardRoute,
	AuthenticatedGastosRoute,
	AuthenticatedInventarioRoute,
	AuthenticatedProduccionRoute,
	AuthenticatedSanidadRoute,
	AuthenticatedUsuariosRoute,
	AuthenticatedVentasRoute
};
var rootRouteChildren = {
	IndexRoute,
	AuthenticatedRouteRoute: AuthenticatedRouteRoute._addFileChildren(AuthenticatedRouteRouteChildren),
	LoginRoute,
	ResetPasswordRoute,
	ApiPublicInviteOwnerRoute
};
var routeTree = Route$12._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
