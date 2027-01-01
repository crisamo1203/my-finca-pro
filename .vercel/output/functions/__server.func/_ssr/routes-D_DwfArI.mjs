import { require_jsx_runtime } from "../_libs/react.mjs";
import { Link } from "../_libs/@tanstack/react-router+[6...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-D_DwfArI.js
var import_jsx_runtime = require_jsx_runtime();
function Index() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-5xl font-extrabold tracking-tight text-primary",
				children: "MyFinca_Pro"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-lg text-muted-foreground",
				children: "Gestión profesional de tu finca: inventario de ganado, producción, sanidad, ventas y gastos."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				search: { next: "/dashboard" },
				className: "rounded-xl bg-primary px-8 py-3 text-lg font-semibold text-primary-foreground",
				children: "Entrar"
			})
		]
	});
}
//#endregion
export { Index as component };
