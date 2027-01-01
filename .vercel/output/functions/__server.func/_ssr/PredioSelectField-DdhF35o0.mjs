import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_jsx_runtime, require_react } from "../_libs/react.mjs";
import { useQuery } from "../_libs/tanstack__react-query.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
import { insertOfflineFirst, runGuarded, usePredios, useRole } from "./finca-CuCVpoXj.mjs";
import { FieldBox, PhotoCaptureField } from "./FieldBox-BZUd5G9o.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PredioSelectField-DdhF35o0.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field$1 = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
function useClientes() {
	return useQuery({
		queryKey: ["clientes-roles"],
		queryFn: async () => {
			const { data, error } = await supabase.from("user_roles").select("user_id, role").eq("role", "cliente");
			if (error) throw error;
			return (data ?? []).map((row, idx) => ({
				user_id: row.user_id,
				label: `Cliente ${idx + 1} (${row.user_id.slice(0, 8)}…)`
			}));
		}
	});
}
function ClienteAssignField({ value, onChangeValue, className }) {
	const { data: me } = useRole();
	const { data: clientes = [], isLoading } = useClientes();
	if (me?.role !== "admin") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
		label: "Asignar a cliente",
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			name: "assigned_to",
			value,
			onChange: (e) => onChangeValue(e.target.value),
			className: field$1,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: "",
				children: isLoading ? "Cargando clientes..." : "Sin asignar / Solo admin"
			}), clientes.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
				value: c.user_id,
				children: c.label
			}, c.user_id))]
		})
	});
}
var field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
var CREATE_PREDIO_OPTION = "__CREATE_PREDIO__";
function PredioSelectField({ label = "Predio", name = "predio_id", value, onChangeValue, emptyOptionLabel = "Seleccionar predio", required, className }) {
	const qc = useQueryClient();
	const { data: predios = [] } = usePredios();
	const dlg = (0, import_react.useRef)(null);
	const [internalVal, setInternalVal] = (0, import_react.useState)("");
	const currentVal = value !== void 0 ? value : internalVal;
	const [assignedTo, setAssignedTo] = (0, import_react.useState)("");
	const [foto, setFoto] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)(null);
	function setSelected(id) {
		if (value === void 0) setInternalVal(id);
		onChangeValue?.(id);
	}
	function handleSelectChange(e) {
		const val = e.target.value;
		if (val === "__CREATE_PREDIO__") {
			setErr(null);
			setFoto(null);
			setAssignedTo("");
			dlg.current?.showModal();
			return;
		}
		setSelected(val);
	}
	async function handleCreatePredio(e) {
		e.preventDefault();
		e.stopPropagation();
		const form = e.currentTarget;
		await runGuarded("inline-create-predio", async () => {
			setSaving(true);
			setErr(null);
			try {
				const f = new FormData(form);
				const nombre = (f.get("nombre") || "").trim();
				const propietario = (f.get("propietario") || "").trim() || null;
				const primerLote = (f.get("lote") || "").trim();
				const res = await insertOfflineFirst("predios", "predios", {
					nombre,
					propietario,
					foto_url: foto,
					assigned_to: assignedTo || null
				});
				if (!res.ok || !res.id) {
					setErr(res.error ?? "No se pudo guardar el predio.");
					return;
				}
				if (primerLote) await insertOfflineFirst("lotes", "lotes", {
					predio_id: res.id,
					nombre: primerLote,
					assigned_to: assignedTo || null
				});
				await qc.invalidateQueries({ queryKey: ["predios"] });
				await qc.invalidateQueries({ queryKey: ["lotes"] });
				form.reset();
				setFoto(null);
				setAssignedTo("");
				setSelected(res.id);
				dlg.current?.close();
			} finally {
				setSaving(false);
			}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldBox, {
		label,
		required,
		className,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
			name,
			required,
			value: currentVal,
			onChange: handleSelectChange,
			className: field,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: "",
					children: emptyOptionLabel
				}),
				predios.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: p.id,
					children: p.nombre
				}, p.id)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
					value: CREATE_PREDIO_OPTION,
					children: "+ Crear nuevo predio..."
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dialog", {
		ref: dlg,
		className: "m-auto w-[min(95vw,28rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: handleCreatePredio,
			className: "space-y-3 p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Nuevo predio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ClienteAssignField, {
					value: assignedTo,
					onChangeValue: setAssignedTo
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
					value: foto,
					onChangePhoto: setFoto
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
						children: saving ? "Guardando..." : "Guardar predio"
					})]
				})
			]
		})
	})] });
}
//#endregion
export { ClienteAssignField, PredioSelectField, useClientes };
