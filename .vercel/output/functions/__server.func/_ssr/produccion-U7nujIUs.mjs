import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { insertOfflineFirst, runGuarded, usePredios, useProduccionHuevos, useProduccionLeche } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/produccion-U7nujIUs.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
function Produccion() {
	const qc = useQueryClient();
	const { data: predios = [] } = usePredios();
	const { data: huevos = [] } = useProduccionHuevos();
	const { data: leche = [] } = useProduccionLeche();
	const [tipoRegistro, setTipoRegistro] = (0, import_react.useState)("Avicola");
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const predioNombre = (id) => predios.find((p) => p.id === id)?.nombre ?? "—";
	async function saveProduccion(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-produccion", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const fecha = f.get("fecha") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
				const predioId = (f.get("predio_id") || "").trim() || null;
				const assignedUserId = assignedTo || null;
				if (tipoRegistro === "Avicola") {
					const cantidad = Math.max(0, Number(f.get("cantidad_huevos") ?? 0));
					const observaciones = (f.get("observaciones_huevos") || "").trim() || null;
					const res = await insertOfflineFirst("produccion_huevos", "produccion_huevos", {
						fecha,
						cantidad,
						predio_id: predioId,
						observaciones,
						foto_url: foto,
						assigned_to: assignedUserId
					});
					if (!res.ok) return setErr(res.error ?? "Error al guardar recolección de huevos.");
					await qc.invalidateQueries({ queryKey: ["produccion_huevos"] });
				} else {
					const litros = Math.max(0, Number(f.get("litros") ?? 0));
					const kilosRaw = (f.get("kilos_leche") || "").trim();
					const turno = f.get("turno") || "mañana";
					const res = await insertOfflineFirst("produccion_leche", "produccion_leche", {
						fecha,
						turno,
						litros,
						kilos_leche: kilosRaw ? Number(kilosRaw) : null,
						predio_id: predioId,
						foto_url: foto,
						assigned_to: assignedUserId
					});
					if (!res.ok) return setErr(res.error ?? "Error al guardar registro de leche.");
					await qc.invalidateQueries({ queryKey: ["produccion_leche"] });
				}
				form.reset();
				setAssignedTo("");
				setFoto(null);
				setMsg("Guardado correctamente");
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
				children: "Producción diaria"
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
				onSubmit: saveProduccion,
				className: "finca-surface space-y-4 rounded-xl border border-border bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Nuevo registro de producción"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setTipoRegistro("Avicola"),
								className: `rounded-md px-4 py-1.5 ${tipoRegistro === "Avicola" ? "bg-card font-medium shadow-xs" : ""}`,
								children: "Avícola (Huevos)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setTipoRegistro("Leche"),
								className: `rounded-md px-4 py-1.5 ${tipoRegistro === "Leche" ? "bg-card font-medium shadow-xs" : ""}`,
								children: "Ordeño / Leche"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
								value: assignedTo,
								onChangeValue: setAssignedTo,
								className: "sm:col-span-2 lg:col-span-3"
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
							tipoRegistro === "Avicola" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
								label: "Cantidad de huevos",
								required: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "cantidad_huevos",
									type: "number",
									min: 1,
									required: true,
									placeholder: "Ej. 25",
									className: field
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
								label: "Observaciones / rotos",
								className: "sm:col-span-2 lg:col-span-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									name: "observaciones_huevos",
									placeholder: "Ej. 1 roto / 2 rotos",
									className: field
								})
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Litros de leche",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "litros",
										type: "number",
										step: "0.1",
										min: .1,
										required: true,
										placeholder: "0.0",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Turno de ordeño",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "turno",
										className: field,
										defaultValue: "mañana",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "mañana",
											children: "Mañana"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "tarde",
											children: "Tarde"
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Kilos de leche (opcional)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "kilos_leche",
										type: "number",
										step: "0.1",
										placeholder: "0.0",
										className: field
									})
								})
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
								label: tipoRegistro === "Avicola" ? "Foto recolección / galpón" : "Foto del ordeño",
								value: foto,
								onChangePhoto: setFoto,
								className: "sm:col-span-2 lg:col-span-3"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: saving,
						className: "rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground disabled:opacity-50",
						children: saving ? "Guardando..." : "Guardar producción"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-5 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
									children: "Huevos"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5",
									children: "Observaciones"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [huevos.map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: h.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: h.foto_url,
										alt: "Huevos",
										className: "h-9 w-9 rounded object-cover"
									}) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5",
									children: h.fecha
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: predioNombre(h.predio_id)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 font-medium",
									children: h.cantidad
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: h.observaciones ?? "—"
								})
							]
						}, h.id)), huevos.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 5,
							className: "p-4 text-center text-muted-foreground",
							children: "Sin registros de huevos."
						}) })] })]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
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
									children: "Turno"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5",
									children: "Predio"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2.5",
									children: "Litros"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [leche.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: l.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: l.foto_url,
										alt: "Ordeño",
										className: "h-9 w-9 rounded object-cover"
									}) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5",
									children: l.fecha
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 capitalize",
									children: l.turno
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: predioNombre(l.predio_id)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 font-medium",
									children: [l.litros, " L"]
								})
							]
						}, l.id)), leche.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 5,
							className: "p-4 text-center text-muted-foreground",
							children: "Sin registros de leche."
						}) })] })]
					})
				})]
			})
		]
	});
}
//#endregion
export { Produccion as component };
