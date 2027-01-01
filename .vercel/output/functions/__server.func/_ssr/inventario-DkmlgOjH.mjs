import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { insertOfflineFirst, parseCopMiles, runGuarded, useAnimales, useLotes, usePredios, useRole } from "./finca-CuCVpoXj.mjs";
import { CircleCheck } from "../_libs/lucide-react4.mjs";
import { Pencil, Plus } from "../_libs/lucide-react5.mjs";
import { CopPriceField, FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
import { ClienteAssignField, PredioSelectField, useClientes } from "./PredioSelectField-DdhF35o0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/inventario-DkmlgOjH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
var RAZAS_LISTADO = [
	"Gyr",
	"Brahman (Gris y Rojo)",
	"Brangus",
	"Cebu",
	"Criollo",
	"Ponedoras",
	"Blanco Orejinegro (BON)",
	"Romosinuano",
	"Sanmartinero",
	"Hartón del Valle",
	"Costeño con Cuernos",
	"Chino Santandereano",
	"Casanareño",
	"Bolívar (Sanjuanero)",
	"Holstein",
	"Jersey",
	"Pardo Suizo",
	"Simmental",
	"Charolais",
	"Limousin",
	"Aberdeen Angus",
	"F1 (Cruce Cebú x Taurus)"
];
function Inventario() {
	const qc = useQueryClient();
	const { data: me } = useRole();
	const { data: clientesRoles = [] } = useClientes();
	const { data: animales = [] } = useAnimales();
	const { data: predios = [] } = usePredios();
	const { data: lotes = [] } = useLotes();
	const [fCliente, setFCliente] = (0, import_react.useState)("");
	const [fPredio, setFPredio] = (0, import_react.useState)("");
	const [fLote, setFLote] = (0, import_react.useState)("");
	const dlg = (0, import_react.useRef)(null);
	const pdlg = (0, import_react.useRef)(null);
	const ldlg = (0, import_react.useRef)(null);
	const edlg = (0, import_react.useRef)(null);
	const [predioSel, setPredioSel] = (0, import_react.useState)("");
	const [loteSel, setLoteSel] = (0, import_react.useState)("");
	const [esLote, setEsLote] = (0, import_react.useState)(false);
	const [origen, setOrigen] = (0, import_react.useState)("Compra");
	const [valorCompraText, setValorCompraText] = (0, import_react.useState)("");
	const [fotoAnimal, setFotoAnimal] = (0, import_react.useState)(null);
	const [fotoPredio, setFotoPredio] = (0, import_react.useState)(null);
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [assignedToPredio, setAssignedToPredio] = (0, import_react.useState)("");
	const [editId, setEditId] = (0, import_react.useState)(null);
	const [editAssignedTo, setEditAssignedTo] = (0, import_react.useState)("");
	const [editPropietario, setEditPropietario] = (0, import_react.useState)("");
	const [editPredioId, setEditPredioId] = (0, import_react.useState)("");
	const [editLoteId, setEditLoteId] = (0, import_react.useState)("");
	const [editCantidad, setEditCantidad] = (0, import_react.useState)("1");
	const [editPeso, setEditPeso] = (0, import_react.useState)("");
	const [editEstado, setEditEstado] = (0, import_react.useState)("activo");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [statusMsg, setStatusMsg] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)(null);
	const isAdmin = me?.role === "admin";
	const clientesDisponibles = (0, import_react.useMemo)(() => {
		const set = /* @__PURE__ */ new Set();
		for (const a of animales) if (a.propietario?.trim()) set.add(a.propietario.trim());
		for (const p of predios) if (p.propietario?.trim()) set.add(p.propietario.trim());
		return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
	}, [animales, predios]);
	const prediosFiltradosPorCliente = (0, import_react.useMemo)(() => {
		if (!fCliente) return predios;
		const prediosIdsDeAnimalesDelCliente = new Set(animales.filter((a) => (a.propietario ?? "").trim() === fCliente && a.predio_id).map((a) => a.predio_id));
		return predios.filter((p) => (p.propietario ?? "").trim() === fCliente || prediosIdsDeAnimalesDelCliente.has(p.id));
	}, [
		fCliente,
		predios,
		animales
	]);
	const list = (0, import_react.useMemo)(() => {
		return animales.filter((a) => {
			const prop = (a.propietario ?? "").trim();
			if (fCliente === "__SIN_ASIGNAR__" && prop) return false;
			if (fCliente && fCliente !== "__SIN_ASIGNAR__" && prop !== fCliente) return false;
			if (fPredio && a.predio_id !== fPredio) return false;
			if (fLote && a.lote_id !== fLote) return false;
			return true;
		});
	}, [
		animales,
		fCliente,
		fPredio,
		fLote
	]);
	const totalUnidadesFiltradas = (0, import_react.useMemo)(() => {
		return list.reduce((acc, a) => acc + (a.es_lote ? Math.max(1, Number(a.cantidad ?? 1)) : 1), 0);
	}, [list]);
	const name = (arr, id) => arr.find((x) => x.id === id)?.nombre ?? "—";
	const clienteLabel = (userId) => {
		if (!userId) return "—";
		return clientesRoles.find((c) => c.user_id === userId)?.label ?? userId.slice(0, 8);
	};
	function resetAnimalForm(form) {
		form?.reset();
		setPredioSel("");
		setLoteSel("");
		setEsLote(false);
		setOrigen("Compra");
		setValorCompraText("");
		setFotoAnimal(null);
		setAssignedTo("");
		setErr(null);
	}
	function openEdit(a) {
		setErr(null);
		setEditId(a.id);
		setEditAssignedTo(a.assigned_to ?? "");
		setEditPropietario(a.propietario ?? "");
		setEditPredioId(a.predio_id ?? "");
		setEditLoteId(a.lote_id ?? "");
		setEditCantidad(String(a.es_lote ? Math.max(1, Number(a.cantidad ?? 1)) : 1));
		setEditPeso(a.peso_actual != null ? String(a.peso_actual) : "");
		setEditEstado(a.estado ?? "activo");
		edlg.current?.showModal();
	}
	async function saveEdit(e) {
		e.preventDefault();
		if (!editId) return;
		await runGuarded("edit-animal", async () => {
			setSaving(true);
			setErr(null);
			try {
				const cantNum = Math.max(1, Number(editCantidad) || 1);
				const pesoNum = editPeso.trim() !== "" ? Number(editPeso) : null;
				const { error } = await supabase.from("animales").update({
					assigned_to: editAssignedTo || null,
					propietario: editPropietario.trim() || null,
					predio_id: editPredioId || null,
					lote_id: editLoteId || null,
					cantidad: cantNum,
					peso_actual: pesoNum,
					estado: editEstado
				}).eq("id", editId);
				if (error) {
					setErr(error.message);
					return;
				}
				edlg.current?.close();
				setStatusMsg("Registro actualizado correctamente");
				await qc.invalidateQueries({ queryKey: ["animales"] });
			} finally {
				setSaving(false);
			}
		});
	}
	async function save(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-animal", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const v = (k) => (f.get(k) || "").trim() || null;
				const payload = {
					codigo: v("codigo"),
					nombre: v("nombre"),
					especie: v("especie") ?? "bovino",
					raza: v("raza"),
					sexo: esLote ? null : v("sexo"),
					propietario: v("propietario"),
					predio_id: predioSel || null,
					lote_id: loteSel || null,
					peso_actual: v("peso") ? Number(v("peso")) : null,
					es_lote: esLote,
					cantidad: esLote ? Math.max(1, Number(v("cantidad") ?? 1)) : 1,
					fecha_nacimiento: v("fecha"),
					foto_url: fotoAnimal,
					estado: "activo",
					origen,
					assigned_to: assignedTo || null
				};
				if (origen === "Compra") {
					payload.valor_compra = parseCopMiles(valorCompraText) || null;
					payload.procedencia = v("procedencia");
				}
				const res = await insertOfflineFirst("animales", "animales", payload);
				if (!res.ok) {
					setErr(res.error ?? "No se pudo guardar.");
					return;
				}
				resetAnimalForm(form);
				dlg.current?.close();
				setStatusMsg(res.offlineQueued ? "Guardado localmente (pendiente de sincronizar)" : "Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["animales"] });
			} finally {
				setSaving(false);
			}
		});
	}
	async function savePredio(e) {
		e.preventDefault();
		const form = e.currentTarget;
		await runGuarded("save-predio", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const nombre = (f.get("nombre") || "").trim();
				const propietario = (f.get("propietario") || "").trim() || null;
				const lote = (f.get("lote") || "").trim();
				const res = await insertOfflineFirst("predios", "predios", {
					nombre,
					propietario,
					foto_url: fotoPredio,
					assigned_to: assignedToPredio || null
				});
				if (!res.ok) {
					setErr(res.error ?? "No se pudo guardar el predio.");
					return;
				}
				if (lote && res.id) await insertOfflineFirst("lotes", "lotes", {
					predio_id: res.id,
					nombre: lote,
					assigned_to: assignedToPredio || null
				});
				form.reset();
				setFotoPredio(null);
				setAssignedToPredio("");
				pdlg.current?.close();
				setStatusMsg(res.offlineQueued ? "Predio guardado en local" : "Guardado correctamente");
				await qc.invalidateQueries({ queryKey: ["predios"] });
				await qc.invalidateQueries({ queryKey: ["lotes"] });
			} finally {
				setSaving(false);
			}
		});
	}
	async function saveLoteInline(e) {
		e.preventDefault();
		e.stopPropagation();
		const form = e.currentTarget;
		await runGuarded("inline-create-lote", async () => {
			setSaving(true);
			setErr(null);
			try {
				const nombre = (new FormData(form).get("nombre_lote") || "").trim();
				if (!nombre) return;
				const res = await insertOfflineFirst("lotes", "lotes", {
					predio_id: predioSel || null,
					nombre,
					assigned_to: assignedTo || null
				});
				if (!res.ok || !res.id) {
					setErr(res.error ?? "No se pudo crear el lote.");
					return;
				}
				await qc.invalidateQueries({ queryKey: ["lotes"] });
				form.reset();
				setLoteSel(res.id);
				ldlg.current?.close();
			} finally {
				setSaving(false);
			}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "Inventario de ganado"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted-foreground",
					children: [
						list.length,
						" registros · ",
						totalUnidadesFiltradas,
						" cabezas/unidades visibles"
					]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setErr(null);
							setFotoPredio(null);
							setAssignedToPredio("");
							pdlg.current?.showModal();
						},
						className: "finca-surface rounded-lg border border-border px-4 py-2.5",
						children: "Nuevo predio"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => {
							resetAnimalForm(null);
							dlg.current?.showModal();
						},
						className: "finca-surface flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Animal / Lote"]
					})]
				})]
			}),
			statusMsg && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }),
						" ",
						statusMsg
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setStatusMsg(null),
					className: "text-xs underline",
					children: "Ocultar"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Cliente / propietario",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: `${field} w-auto min-w-48`,
							value: fCliente,
							onChange: (e) => {
								setFCliente(e.target.value);
								setFPredio("");
								setFLote("");
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Todos los clientes"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "__SIN_ASIGNAR__",
									children: "Sin asignar"
								}),
								clientesDisponibles.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: c,
									children: c
								}, c))
							]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Predio",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: `${field} w-auto min-w-44`,
							value: fPredio,
							onChange: (e) => {
								setFPredio(e.target.value);
								setFLote("");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Todos los predios"
							}), prediosFiltradosPorCliente.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: p.id,
								children: p.nombre
							}, p.id))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
						label: "Lote",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: `${field} w-auto min-w-44`,
							value: fLote,
							onChange: (e) => setFLote(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Todos los lotes"
							}), lotes.filter((l) => !fPredio || l.predio_id === fPredio).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: l.id,
								children: l.nombre
							}, l.id))]
						})
					}),
					(fCliente || fPredio || fLote) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => {
							setFCliente("");
							setFPredio("");
							setFLote("");
						},
						className: "rounded-lg border border-border px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted",
						children: "Limpiar filtros"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "finca-surface overflow-x-auto rounded-xl border border-border bg-card",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-muted text-left text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: [
							"Foto",
							"Código",
							"Propietario",
							...isAdmin ? ["Usuario asignado"] : [],
							"Clase / Especie",
							"Sexo",
							"Predio",
							"Lote",
							"Cantidad",
							"Peso (kg)",
							"Estado",
							...isAdmin ? ["Acción"] : []
						].map((h) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2.5 font-medium",
							children: h
						}, h)) })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [list.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-border transition-colors hover:bg-muted/40",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: a.foto_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: a.foto_url,
									alt: a.codigo,
									className: "h-10 w-10 rounded-md object-cover"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "—"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2.5 font-medium",
								children: a.codigo
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: a.propietario ?? "—"
							}),
							isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 text-xs",
								children: clienteLabel(a.assigned_to)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 capitalize",
								children: a.especie
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: a.es_lote ? "Lote" : a.sexo ?? "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: name(predios, a.predio_id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: name(lotes, a.lote_id)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: a.es_lote ? `${a.cantidad} (grupo)` : a.cantidad ?? 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3",
								children: [a.peso_actual ?? "—", a.es_lote && a.peso_actual ? " prom." : ""]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 capitalize",
								children: a.estado
							}),
							isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => openEdit(a),
									className: "inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-3.5 w-3.5" }), " Editar"]
								})
							})
						]
					}, a.id)), list.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: isAdmin ? 12 : 10,
						className: "p-6 text-center text-muted-foreground",
						children: "No hay animales registrados con este filtro."
					}) })] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
				ref: edlg,
				className: "m-auto w-[min(95vw,30rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: saveEdit,
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Editar registro (Admin)"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
							value: editAssignedTo,
							onChangeValue: setEditAssignedTo
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(FieldBox, {
							label: "Cliente / propietario (nombre)",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								list: "lista-clientes-edit",
								value: editPropietario,
								onChange: (e) => setEditPropietario(e.target.value),
								placeholder: "Nombre del cliente",
								className: field
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", {
								id: "lista-clientes-edit",
								children: clientesDisponibles.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: c }, c))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PredioSelectField, {
							label: "Predio",
							name: "",
							emptyOptionLabel: "Sin predio",
							value: editPredioId,
							onChangeValue: (id) => {
								setEditPredioId(id);
								setEditLoteId("");
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Lote",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: editLoteId,
								onChange: (e) => setEditLoteId(e.target.value),
								className: field,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "Sin lote"
								}), lotes.filter((l) => !editPredioId || l.predio_id === editPredioId).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: l.id,
									children: l.nombre
								}, l.id))]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
								label: "Cantidad",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 1,
									value: editCantidad,
									onChange: (e) => setEditCantidad(e.target.value),
									className: field
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
								label: "Peso (kg)",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									step: "0.1",
									value: editPeso,
									onChange: (e) => setEditPeso(e.target.value),
									className: field
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Estado",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: editEstado,
								onChange: (e) => setEditEstado(e.target.value),
								className: field,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "activo",
										children: "Activo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "inactivo",
										children: "Inactivo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "vendido",
										children: "Vendido"
									})
								]
							})
						}),
						err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: err
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: saving,
								onClick: () => edlg.current?.close(),
								className: "rounded-lg border border-border px-4 py-2 disabled:opacity-50",
								children: "Cancelar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								className: "rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50",
								children: saving ? "Guardando..." : "Guardar cambios"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
				ref: dlg,
				className: "m-auto w-[min(95vw,34rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: save,
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Nuevo registro de inventario"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-2 rounded-lg bg-muted p-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEsLote(false),
								className: `rounded-md py-2 ${!esLote ? "bg-card font-medium shadow-xs" : ""}`,
								children: "Individual"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setEsLote(true),
								className: `rounded-md py-2 ${esLote ? "bg-card font-medium shadow-xs" : ""}`,
								children: "Lote / Grupo"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid grid-cols-2 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
									value: assignedTo,
									onChangeValue: setAssignedTo,
									className: "col-span-2"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: esLote ? "Código del lote" : "Arete / código",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "codigo",
										required: true,
										placeholder: esLote ? "Ej. LOTE-PON-01" : "Ej. 1045",
										className: field
									})
								}),
								esLote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Cantidad de animales",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "cantidad",
										type: "number",
										min: 1,
										required: true,
										placeholder: "Ej. 30",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Nombre / descripción",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "nombre",
										placeholder: "Opcional",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Clase / especie",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "especie",
										className: field,
										defaultValue: "bovino",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "bovino",
												children: "Bovino"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "avicola",
												children: "Avícola"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "caprino",
												children: "Caprino"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "porcino",
												children: "Porcino"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "equino",
												children: "Equino"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "ovino",
												children: "Ovino"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "bufalino",
												children: "Bufalino"
											})
										]
									})
								}),
								!esLote && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Sexo",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "sexo",
										className: field,
										defaultValue: "",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Seleccionar"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Macho",
												children: "Macho"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Hembra",
												children: "Hembra"
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Raza",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "raza",
										className: field,
										defaultValue: "",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Seleccionar raza"
										}), RAZAS_LISTADO.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: r,
											children: r
										}, r))]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Cliente / propietario (nombre)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "propietario",
										placeholder: "Nombre del cliente",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PredioSelectField, {
									label: "Predio",
									name: "predio_id",
									value: predioSel,
									onChangeValue: (id) => {
										setPredioSel(id);
										setLoteSel("");
									}
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Lote / ubicación",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										name: "lote_id",
										className: field,
										value: loteSel,
										onChange: (e) => {
											if (e.target.value === "__CREATE_LOTE__") {
												setErr(null);
												ldlg.current?.showModal();
												return;
											}
											setLoteSel(e.target.value);
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Seleccionar lote"
											}),
											lotes.filter((l) => !predioSel || l.predio_id === predioSel).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: l.id,
												children: l.nombre
											}, l.id)),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "__CREATE_LOTE__",
												children: "+ Crear nuevo lote..."
											})
										]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: esLote ? "Peso promedio (kg)" : "Peso actual (kg)",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "peso",
										type: "number",
										step: "0.1",
										placeholder: "0.0",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Fecha nacimiento / ingreso",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "fecha",
										type: "date",
										className: field
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Origen",
									required: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										value: origen,
										onChange: (e) => setOrigen(e.target.value),
										className: field,
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Compra",
												children: "Compra"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Nacimiento en Finca",
												children: "Nacimiento en Finca"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Donacion",
												children: "Donación"
											})
										]
									})
								}),
								origen === "Compra" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopPriceField, {
									label: "Valor de compra (COP)",
									value: valorCompraText,
									onChangeValue: setValorCompraText
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
									label: "Procedencia / proveedor",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										name: "procedencia",
										placeholder: "Ej. Coyaima / Melgar / Plaza",
										className: field
									})
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
									label: "Foto del animal o lote",
									value: fotoAnimal,
									onChangePhoto: setFotoAnimal,
									className: "col-span-2"
								})
							]
						}),
						err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: err
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: saving,
								onClick: () => dlg.current?.close(),
								className: "rounded-lg border border-border px-4 py-2 disabled:opacity-50",
								children: "Cancelar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								className: "rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50",
								children: saving ? "Guardando..." : "Guardar"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
				ref: pdlg,
				className: "m-auto w-[min(95vw,28rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: savePredio,
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Nuevo predio"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
							value: assignedToPredio,
							onChangeValue: setAssignedToPredio
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Nombre del predio",
							required: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "nombre",
								required: true,
								placeholder: "Ej. San Miguel",
								className: field
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Cliente / propietario (nombre)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "propietario",
								placeholder: "Nombre del dueño",
								className: field
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Primer lote / ubicación (opcional)",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "lote",
								placeholder: "Ej. Galpón Postura / Potrero 1",
								className: field
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhotoCaptureField, {
							label: "Foto del predio",
							value: fotoPredio,
							onChangePhoto: setFotoPredio
						}),
						err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-destructive",
							children: err
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: saving,
								onClick: () => pdlg.current?.close(),
								className: "rounded-lg border border-border px-4 py-2 disabled:opacity-50",
								children: "Cancelar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								className: "rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50",
								children: saving ? "Guardando..." : "Guardar"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
				ref: ldlg,
				className: "m-auto w-[min(95vw,24rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: saveLoteInline,
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-semibold",
							children: "Nuevo lote / ubicación"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
							label: "Nombre del lote o potrero",
							required: true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								name: "nombre_lote",
								required: true,
								placeholder: "Ej. Potrero 1 / Galpón Postura",
								className: field
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex justify-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: saving,
								onClick: () => ldlg.current?.close(),
								className: "rounded-lg border border-border px-4 py-2 disabled:opacity-50",
								children: "Cancelar"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								disabled: saving,
								className: "rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50",
								children: saving ? "Guardando..." : "Guardar lote"
							})]
						})
					]
				})
			})
		]
	});
}
//#endregion
export { Inventario as component };
