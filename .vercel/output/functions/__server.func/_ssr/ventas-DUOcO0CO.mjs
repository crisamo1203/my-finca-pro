import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { formatCop, insertOfflineFirst, parseCopMiles, runGuarded, useVentas } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { CopPriceField, FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ventas-DUOcO0CO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
function Ventas() {
	const qc = useQueryClient();
	const { data: ventas = [] } = useVentas();
	const [tipoVenta, setTipoVenta] = (0, import_react.useState)("Cubeta");
	const [metodoPago, setMetodoPago] = (0, import_react.useState)("Efectivo");
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [totalText, setTotalText] = (0, import_react.useState)("");
	const [saldoPendienteText, setSaldoPendienteText] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const esFiadoOCredito = metodoPago === "Debe" || metodoPago === "Credito";
	const unidadPlaceholder = tipoVenta === "Carne Libra" ? "Ej. 10 libras" : tipoVenta === "Cubeta" ? "Ej. 2 cubetas" : "Ej. 1 animal / arete";
	async function save(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-venta", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const total = parseCopMiles(totalText);
				if (total <= 0) return setErr("Ingresa un valor total válido en COP.");
				const saldoPendiente = esFiadoOCredito ? parseCopMiles(saldoPendienteText) : 0;
				if (esFiadoOCredito && saldoPendiente > total) return setErr("El saldo pendiente no puede ser mayor al valor total de la venta.");
				const conceptoBase = (f.get("concepto") || "").trim();
				const detalleCant = (f.get("detalle_cantidad") || "").trim();
				const conceptoFinal = detalleCant ? `${conceptoBase || tipoVenta} (${detalleCant})` : conceptoBase || tipoVenta;
				const comprador = esFiadoOCredito ? (f.get("comprador") || "").trim() || null : null;
				const obsUser = (f.get("observaciones") || "").trim();
				const observaciones = [esFiadoOCredito && comprador ? `Cliente/Deudor: ${comprador}${saldoPendiente > 0 ? ` · Debe: ${formatCop(saldoPendiente)}` : ""}` : esFiadoOCredito && saldoPendiente > 0 ? `Debe: ${formatCop(saldoPendiente)}` : "", obsUser].filter(Boolean).join(" | ") || null;
				const res = await insertOfflineFirst("ventas", "ventas", {
					fecha: f.get("fecha") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					concepto: conceptoFinal,
					cantidad: Math.max(1, Number(f.get("cantidad") ?? 1)),
					valor_unitario: total,
					total,
					predio_id: (f.get("predio_id") || "").trim() || null,
					tipo_venta: tipoVenta,
					metodo_pago: metodoPago,
					comprador,
					saldo_pendiente: saldoPendiente,
					observaciones,
					foto_url: foto,
					assigned_to: assignedTo || null
				});
				if (!res.ok) return setErr(res.error ?? "No se pudo guardar la venta.");
				form.reset();
				setAssignedTo("");
				setTotalText("");
				setSaldoPendienteText("");
				setFoto(null);
				setMsg("Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["ventas"] });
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
				children: "Ventas"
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
						label: "Tipo de venta",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: tipoVenta,
							onChange: (e) => setTipoVenta(e.target.value),
							className: field,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Cubeta",
									children: "Cubeta"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Carne Libra",
									children: "Carne Libra"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Animal",
									children: "Animal"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Método de pago",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: metodoPago,
							onChange: (e) => setMetodoPago(e.target.value),
							className: field,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Efectivo",
									children: "Efectivo"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Transferencia",
									children: "Transferencia"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Debe",
									children: "Debe (Fiado)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Credito",
									children: "Crédito"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Concepto / producto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "concepto",
							placeholder: "Ej. Huevos ponedora / Carne caprino",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Detalle / unidad",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "detalle_cantidad",
							placeholder: unidadPlaceholder,
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Unidades / cantidad",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "cantidad",
							type: "number",
							min: 1,
							defaultValue: 1,
							required: true,
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopPriceField, {
						label: "Valor total (COP)",
						value: totalText,
						onChangeValue: setTotalText,
						required: true
					}),
					esFiadoOCredito && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Comprador / deudor",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "comprador",
							required: true,
							placeholder: "Ej. Luis Enrique / Luz Dibia",
							className: field
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopPriceField, {
						label: "Saldo pendiente / debe (COP)",
						value: saldoPendienteText,
						onChangeValue: setSaldoPendienteText
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Observaciones / abonos",
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "observaciones",
							placeholder: "Ej. Pagó 1 cubeta, debe 1 / precio especial",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
						label: "Foto comprobante / soporte",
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
							children: saving ? "Guardando..." : "Registrar venta"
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
								children: "Tipo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Concepto"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Método"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Total"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Observaciones"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [ventas.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: v.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: v.foto_url,
									alt: v.concepto,
									className: "h-9 w-9 rounded object-cover"
								}) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2.5",
								children: v.fecha
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: v.tipo_venta ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 font-medium",
								children: v.concepto
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: v.metodo_pago ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 font-medium",
								children: formatCop(v.total ?? 0)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: v.observaciones ?? "—"
							})
						]
					}, v.id)), ventas.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 7,
						className: "p-6 text-center text-muted-foreground",
						children: "Sin ventas registradas."
					}) })] })]
				})
			})
		]
	});
}
//#endregion
export { Ventas as component };
