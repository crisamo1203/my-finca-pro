import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { formatCop, insertOfflineFirst, parseCopMiles, runGuarded, useGastos, usePredios } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { CopPriceField, FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/gastos-DF971Lu0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
var INVERSORES_LISTADO = [
	"Daniel Arciniegas",
	"Rosario Tique",
	"Cristian Arciniegas",
	"Salomón Lozano",
	"Jaime Lozano",
	"Ovidio Lozano",
	"Elizabeth Mora",
	"Hugo Arciniegas"
];
function Gastos() {
	const qc = useQueryClient();
	const { data: predios = [] } = usePredios();
	const { data: gastos = [] } = useGastos();
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [valorText, setValorText] = (0, import_react.useState)("");
	const [metodoPago, setMetodoPago] = (0, import_react.useState)("Efectivo");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const predioNombre = (id) => predios.find((p) => p.id === id)?.nombre ?? "—";
	async function save(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-gasto", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const valor = parseCopMiles(valorText);
				if (valor <= 0) return setErr("Ingresa un valor válido en COP.");
				const detalle = (f.get("detalle") || "").trim();
				const inversor = (f.get("inversor") || "").trim() || null;
				const obs = (f.get("observaciones") || "").trim() || null;
				const res = await insertOfflineFirst("gastos", "gastos", {
					fecha: f.get("fecha") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					categoria: (f.get("categoria") || "").trim() || "Administración",
					detalle: detalle || null,
					valor,
					metodo_pago: metodoPago,
					inversor,
					observaciones: obs,
					predio_id: (f.get("predio_id") || "").trim() || null,
					foto_url: foto,
					assigned_to: assignedTo || null
				});
				if (!res.ok) return setErr(res.error ?? "No se pudo guardar el gasto.");
				form.reset();
				setAssignedTo("");
				setValorText("");
				setFoto(null);
				setMsg("Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["gastos"] });
			} finally {
				setSaving(false);
			}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Gastos y administración"
			}),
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
			err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-destructive",
				children: err
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: save,
				className: "finca-surface grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
						value: assignedTo,
						onChangeValue: setAssignedTo,
						className: "sm:col-span-2 lg:col-span-4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Fecha",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "fecha",
							type: "date",
							defaultValue: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PredioSelectField, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Categoría",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "categoria",
							className: field,
							defaultValue: "Concentrados",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Concentrados",
									children: "Concentrados"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Insumos / Sal",
									children: "Insumos / Sal"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Transporte / Fletes",
									children: "Transporte / Fletes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Herramientas / Equipos",
									children: "Herramientas / Equipos"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Mantenimiento / Combustible",
									children: "Mantenimiento / Combustible"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Administración",
									children: "Administración"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopPriceField, {
						label: "Valor (COP)",
						value: valorText,
						onChangeValue: setValorText,
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Detalle del gasto",
						required: true,
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "detalle",
							required: true,
							placeholder: "Ej. 1 bulto concentrado postura / Viaje vacas",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Método de pago",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: metodoPago,
							onChange: (e) => setMetodoPago(e.target.value),
							className: field,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Efectivo",
								children: "Efectivo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "Transferencia",
								children: "Transferencia"
							})]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Inversor / responsable",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "inversor",
							className: field,
							defaultValue: "",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Seleccionar inversor"
							}), INVERSORES_LISTADO.map((inv) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: inv,
								children: inv
							}, inv))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Observaciones",
						className: "sm:col-span-2 lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "observaciones",
							placeholder: "Ej. Envío contraentrega / 60 vaquero",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
						label: "Foto factura / recibo",
						value: foto,
						onChangePhoto: setFoto,
						className: "sm:col-span-2 lg:col-span-4"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2 lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							disabled: saving,
							className: "rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground disabled:opacity-50",
							children: saving ? "Guardando..." : "Registrar gasto"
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
								children: "Foto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Fecha"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Predio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Categoría / Detalle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Inversor"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Método"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Valor"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [gastos.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: g.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: g.foto_url,
									alt: g.categoria,
									className: "h-9 w-9 rounded object-cover"
								}) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2.5",
								children: g.fecha
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: predioNombre(g.predio_id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: g.categoria
								}), g.detalle ? ` · ${g.detalle}` : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: g.inversor ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: g.metodo_pago ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 font-medium",
								children: formatCop(g.valor)
							})
						]
					}, g.id)), gastos.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 7,
						className: "p-6 text-center text-muted-foreground",
						children: "Sin gastos registrados."
					}) })] })]
				})
			})
		]
	});
}
//#endregion
export { Gastos as component };
