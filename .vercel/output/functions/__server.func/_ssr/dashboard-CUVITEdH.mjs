import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useAnimales, usePredios, useProduccionHuevos, useRole } from "./finca-CuCVpoXj.mjs";
import { Baby, Scale, Skull } from "../_libs/lucide-react2.mjs";
import { Syringe } from "../_libs/lucide-react7.mjs";
import { Link } from "../_libs/@tanstack/react-router+[6...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/dashboard-CUVITEdH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function hoyLocal() {
	return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA");
}
function Dashboard() {
	const { data: me } = useRole();
	const { data: animales = [] } = useAnimales();
	const { data: predios = [] } = usePredios();
	const { data: produccionHuevos = [] } = useProduccionHuevos();
	const today = hoyLocal();
	const huevosHoy = (0, import_react.useMemo)(() => {
		return produccionHuevos.filter((r) => r.fecha === today).reduce((sum, r) => sum + (Number(r.cantidad) || 0), 0);
	}, [produccionHuevos, today]);
	const activos = animales.filter((a) => a.estado === "activo");
	const pesoCabezas = (lista) => lista.reduce((sum, a) => sum + Math.max(1, Number(a.cantidad) || 1), 0);
	const cards = [
		{
			label: "Total animales",
			value: pesoCabezas(activos)
		},
		{
			label: "Bovinos",
			value: pesoCabezas(activos.filter((a) => a.especie === "bovino"))
		},
		{
			label: "Avícolas",
			value: pesoCabezas(activos.filter((a) => a.especie === "avicola"))
		},
		{
			label: "Huevos hoy",
			value: huevosHoy
		}
	];
	const group = (key) => {
		const m = /* @__PURE__ */ new Map();
		activos.forEach((a) => {
			const k = key(a);
			m.set(k, (m.get(k) ?? 0) + Math.max(1, Number(a.cantidad) || 1));
		});
		return [...m.entries()].sort((a, b) => b[1] - a[1]);
	};
	const porPredio = group((a) => predios.find((p) => p.id === a.predio_id)?.nombre ?? "Sin predio");
	const porProp = group((a) => a.propietario || "Sin propietario");
	const accesosRapidos = [
		{
			l: "Pesaje",
			i: Scale,
			to: "/ceba"
		},
		{
			l: "Nacimiento",
			i: Baby,
			to: "/inventario"
		},
		{
			l: "Muerte",
			i: Skull,
			to: "/inventario"
		},
		{
			l: "Tratamiento",
			i: Syringe,
			to: "/sanidad"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: me?.role === "admin" ? "Panel de gerencia" : "Registro rápido"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 lg:grid-cols-4",
				children: cards.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-border bg-card p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: c.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-3xl font-bold text-primary",
						children: c.value
					})]
				}, c.label))
			}),
			me?.role !== "admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3",
				children: accesosRapidos.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: b.to,
					className: "flex flex-col items-center gap-2 rounded-xl bg-primary p-6 text-lg font-semibold text-primary-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(b.i, { className: "h-8 w-8" }),
						" ",
						b.l
					]
				}, b.l))
			}),
			me?.role === "admin" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
					title: "Animales por predio",
					rows: porPredio
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
					title: "Animales por propietario",
					rows: porProp
				})]
			})
		]
	});
}
function Bars({ title, rows }) {
	const max = Math.max(1, ...rows.map((r) => r[1]));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl border border-border bg-card p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 font-semibold",
				children: title
			}),
			rows.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Aún no hay datos."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-3",
				children: rows.map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-1 flex justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: k }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium",
						children: v
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2.5 rounded-full bg-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-2.5 rounded-full bg-chart-1",
						style: { width: `${v / max * 100}%` }
					})
				})] }, k))
			})
		]
	});
}
//#endregion
export { Dashboard as component };
