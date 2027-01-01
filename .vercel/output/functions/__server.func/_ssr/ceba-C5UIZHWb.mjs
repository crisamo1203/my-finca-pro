import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { insertOfflineFirst, runGuarded, useAnimales, usePesajes, usePredios } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ceba-C5UIZHWb.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
function Ceba() {
	const qc = useQueryClient();
	const { data: pesajes = [] } = usePesajes();
	const { data: animales = [] } = useAnimales();
	const { data: predios = [] } = usePredios();
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [animalSel, setAnimalSel] = (0, import_react.useState)("");
	const [fechaPesaje, setFechaPesaje] = (0, import_react.useState)(() => (/* @__PURE__ */ new Date()).toISOString().slice(0, 10));
	const [pesoInicial, setPesoInicial] = (0, import_react.useState)("");
	const [pesoActual, setPesoActual] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const ultimoPesajeAnimal = animalSel ? pesajes.find((p) => p.animal_id === animalSel) : void 0;
	function handleSelectAnimal(id) {
		setAnimalSel(id);
		const prev = id ? pesajes.find((p) => p.animal_id === id) : void 0;
		if (prev) setPesoInicial(String(prev.peso_kg));
		else {
			const a = animales.find((x) => x.id === id);
			setPesoInicial(a?.peso_actual ? String(a.peso_actual) : "");
		}
	}
	const pIni = Number(pesoInicial);
	const pAct = Number(pesoActual);
	const tieneCalculo = pesoInicial !== "" && pesoActual !== "" && !Number.isNaN(pIni) && !Number.isNaN(pAct);
	const diferenciaKg = tieneCalculo ? Number((pAct - pIni).toFixed(2)) : null;
	const diasTranscurridos = (() => {
		if (!ultimoPesajeAnimal?.fecha || !fechaPesaje) return 0;
		const d1 = (/* @__PURE__ */ new Date(`${ultimoPesajeAnimal.fecha}T00:00:00`)).getTime();
		const d2 = (/* @__PURE__ */ new Date(`${fechaPesaje}T00:00:00`)).getTime();
		return Math.max(0, Math.round((d2 - d1) / 864e5));
	})();
	const gmdKgDia = tieneCalculo && diasTranscurridos > 0 ? Number(((pAct - pIni) / diasTranscurridos).toFixed(3)) : null;
	const animalNombre = (id) => {
		const a = animales.find((x) => x.id === id);
		return a ? `${a.codigo}${a.nombre ? ` — ${a.nombre}` : ""}` : id;
	};
	const predioNombre = (id) => predios.find((p) => p.id === id)?.nombre ?? "—";
	async function save(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-pesaje", async () => {
			setSaving(true);
			setErr(null);
			try {
				if (!animalSel) return setErr("Selecciona un animal o lote.");
				if (!pesoActual || Number(pesoActual) <= 0) return setErr("Ingresa un peso actual válido.");
				const f = new FormData(form);
				const predioId = (f.get("predio_id") || "").trim() || null;
				const observacion = (f.get("observacion") || "").trim() || null;
				const res = await insertOfflineFirst("pesajes", "pesajes", {
					animal_id: animalSel,
					predio_id: predioId,
					fecha: fechaPesaje || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					peso_kg: Number(pesoActual),
					peso_inicial: pesoInicial !== "" ? Number(pesoInicial) : null,
					diferencia_kg: diferenciaKg,
					gmd_kg_dia: gmdKgDia,
					observacion,
					foto_url: foto,
					assigned_to: assignedTo || null
				});
				if (!res.ok) return setErr(res.error ?? "No se pudo guardar el pesaje.");
				form.reset();
				setAssignedTo("");
				setAnimalSel("");
				setPesoInicial("");
				setPesoActual("");
				setFoto(null);
				setMsg("Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["pesajes"] });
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
				children: "Ceba, pesajes y GMD"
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
						label: "Animal / lote",
						required: true,
						className: "sm:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							required: true,
							className: field,
							value: animalSel,
							onChange: (e) => handleSelectAnimal(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Seleccionar animal o lote"
							}), animales.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: a.id,
								children: [
									a.codigo,
									" ",
									a.nombre ? `— ${a.nombre}` : ""
								]
							}, a.id))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Fecha de pesaje",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							value: fechaPesaje,
							onChange: (e) => setFechaPesaje(e.target.value),
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PredioSelectField, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Peso inicial / anterior (kg)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							step: "0.1",
							value: pesoInicial,
							onChange: (e) => setPesoInicial(e.target.value),
							placeholder: "0.0",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Peso actual (kg)",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "number",
							step: "0.1",
							min: .1,
							required: true,
							value: pesoActual,
							onChange: (e) => setPesoActual(e.target.value),
							placeholder: "0.0",
							className: field
						})
					}),
					tieneCalculo && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border bg-muted/50 px-3.5 py-2.5 text-sm sm:col-span-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-xs font-medium text-muted-foreground",
							children: "Cálculo automático (Ceba / GMD)"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-0.5 font-semibold",
							children: [
								"Diferencia: ",
								diferenciaKg >= 0 ? `+${diferenciaKg} kg` : `${diferenciaKg} kg`,
								gmdKgDia !== null ? ` · GMD: ${gmdKgDia} kg/día (${diasTranscurridos} días)` : ""
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Observación / movimiento",
						className: "sm:col-span-2 lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "observacion",
							placeholder: "Ej. Cambio de potrero / Marca / Observación de ceba",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
						label: "Foto del pesaje",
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
							children: saving ? "Guardando..." : "Guardar pesaje"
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
								children: "Animal / Lote"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Predio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Peso inicial"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Peso actual"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Diferencia"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "GMD"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [pesajes.map((p) => {
						const dif = p.diferencia_kg ?? (p.peso_inicial != null ? Number((p.peso_kg - p.peso_inicial).toFixed(2)) : null);
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-border",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: p.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: p.foto_url,
										alt: "Pesaje",
										className: "h-9 w-9 rounded object-cover"
									}) : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5",
									children: p.fecha
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 font-medium",
									children: animalNombre(p.animal_id)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: predioNombre(p.predio_id)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: p.peso_inicial != null ? `${p.peso_inicial} kg` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 font-medium",
									children: [p.peso_kg, " kg"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: dif != null ? `${dif >= 0 ? "+" : ""}${dif} kg` : "—"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3",
									children: p.gmd_kg_dia != null ? `${p.gmd_kg_dia} kg/d` : "—"
								})
							]
						}, p.id);
					}), pesajes.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 8,
						className: "p-6 text-center text-muted-foreground",
						children: "Sin pesajes registrados."
					}) })] })]
				})
			})
		]
	});
}
//#endregion
export { Ceba as component };
