import { __toESM } from "../_runtime.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { insertOfflineFirst, runGuarded, useAnimales, usePredios, useSanidad } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/sanidad-BjA8cQ51.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
function Sanidad() {
	const qc = useQueryClient();
	const { data: sanidad = [] } = useSanidad();
	const { data: animales = [] } = useAnimales();
	const { data: predios = [] } = usePredios();
	const [tipoEvento, setTipoEvento] = (0, import_react.useState)("Vacunacion");
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [msg, setMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const esMarcacion = tipoEvento === "Marcación";
	const animalLabel = (id) => {
		const a = animales.find((x) => x.id === id);
		return a ? `${a.codigo}${a.nombre ? ` — ${a.nombre}` : ""}` : "—";
	};
	const predioLabel = (id) => predios.find((p) => p.id === id)?.nombre ?? "—";
	async function save(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-sanidad", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const v = (k) => (f.get(k) || "").trim() || null;
				const retiro = v("dias_retiro") ? Math.max(0, Number(v("dias_retiro"))) : 0;
				const res = await insertOfflineFirst("sanidad", "sanidad", {
					animal_id: v("animal_id"),
					predio_id: v("predio_id"),
					tipo: tipoEvento,
					producto: v("producto") ?? (esMarcacion ? "Marcación" : null),
					responsable: v("responsable"),
					fecha_aplicacion: f.get("fecha") || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
					proxima_cita: v("proxima_cita"),
					dias_retiro: retiro,
					foto_url: foto,
					assigned_to: assignedTo || null
				});
				if (!res.ok) return setErr(res.error ?? "No se pudo guardar el registro sanitario.");
				form.reset();
				setAssignedTo("");
				setFoto(null);
				setMsg("Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["sanidad"] });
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
				children: "Sanidad y controles"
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
						label: "Tipo de registro",
						required: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							value: tipoEvento,
							onChange: (e) => setTipoEvento(e.target.value),
							className: field,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Vacunacion",
									children: "Vacunación"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Purga",
									children: "Purga"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Aftosa",
									children: "Aftosa"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Marcación",
									children: "Marcación"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "Tratamiento",
									children: "Tratamiento"
								})
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Animal / lote",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							name: "animal_id",
							className: field,
							defaultValue: "",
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PredioSelectField, {}),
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
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: esMarcacion ? "Marca / hierro / detalle (opcional)" : "Medicamento / vacuna",
						required: !esMarcacion,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "producto",
							required: !esMarcacion,
							placeholder: esMarcacion ? "Ej. Marca Salomón / Hierro 04" : "Ej. Aftosa / Valper / Cerovem",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Veterinario / aplicado por",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "responsable",
							placeholder: "Ej. Orlando Pamo / Eduardo",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Próxima cita / refuerzo",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "proxima_cita",
							type: "date",
							className: field
						})
					}),
					!esMarcacion && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Días de retiro (opcional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							name: "dias_retiro",
							type: "number",
							min: 0,
							defaultValue: 0,
							placeholder: "0",
							className: field
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
						label: "Foto soporte / aplicación",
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
							children: saving ? "Guardando..." : "Guardar registro"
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
								children: "Animal / Lote"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Predio"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Medicamento / Detalle"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Responsable"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2.5",
								children: "Próxima cita"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [sanidad.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: s.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: s.foto_url,
									alt: s.tipo,
									className: "h-9 w-9 rounded object-cover"
								}) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2.5",
								children: s.fecha_aplicacion
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 font-medium",
								children: s.tipo
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: animalLabel(s.animal_id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: predioLabel(s.predio_id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: s.producto ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: s.responsable ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: s.proxima_cita ?? "—"
							})
						]
					}, s.id)), sanidad.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 8,
						className: "p-6 text-center text-muted-foreground",
						children: "Sin registros sanitarios."
					}) })] })]
				})
			})
		]
	});
}
//#endregion
export { Sanidad as component };
