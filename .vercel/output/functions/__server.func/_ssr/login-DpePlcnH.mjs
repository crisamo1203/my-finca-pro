import { createFileRoute, lazyRouteComponent } from "../_libs/@tanstack/react-router+[8...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DpePlcnH.js
var $$splitComponentImporter = () => import("./login-B2GYAEdq.mjs");
function safeNext(v) {
	return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}
var Route = createFileRoute("/login")({
	ssr: false,
	validateSearch: (s) => ({ next: safeNext(s["next"]) }),
	head: () => ({ meta: [
		{ title: "Iniciar sesión — MyFinca_Pro" },
		{
			name: "description",
			content: "Entra a tu cuenta de MyFinca_Pro."
		},
		{
			property: "og:title",
			content: "Iniciar sesión — MyFinca_Pro"
		},
		{
			property: "og:description",
			content: "Entra a tu cuenta de MyFinca_Pro."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route };
