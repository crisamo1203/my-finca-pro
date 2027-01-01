import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { CheckCircle2, Pencil, Plus } from "lucide-react";
import {
  insertOfflineFirst,
  parseCopMiles,
  runGuarded,
  useAnimales,
  useLotes,
  usePredios,
  useRole,
} from "@/lib/finca";
import { supabase } from "@/integrations/supabase/client";
import { CopPriceField, FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField, useClientes } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/inventario")({
  head: () => ({
    meta: [
      { title: "Inventario — MyFinca_Pro" },
      { name: "description", content: "Inventario de ganado y lotes." },
    ],
  }),
  component: Inventario,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

const RAZAS_LISTADO = [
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
  "F1 (Cruce Cebú x Taurus)",
];

function Inventario() {
  const qc = useQueryClient();
  const { data: me } = useRole();
  const { data: clientesRoles = [] } = useClientes();
  const { data: animales = [] } = useAnimales();
  const { data: predios = [] } = usePredios();
  const { data: lotes = [] } = useLotes();

  const [fCliente, setFCliente] = useState("");
  const [fPredio, setFPredio] = useState("");
  const [fLote, setFLote] = useState("");

  const dlg = useRef<HTMLDialogElement>(null);
  const pdlg = useRef<HTMLDialogElement>(null);
  const ldlg = useRef<HTMLDialogElement>(null);
  const edlg = useRef<HTMLDialogElement>(null);

  // Alta
  const [predioSel, setPredioSel] = useState("");
  const [loteSel, setLoteSel] = useState("");
  const [esLote, setEsLote] = useState(false);
  const [origen, setOrigen] = useState<"Compra" | "Nacimiento en Finca" | "Donacion">("Compra");
  const [valorCompraText, setValorCompraText] = useState("");
  const [fotoAnimal, setFotoAnimal] = useState<string | null>(null);
  const [fotoPredio, setFotoPredio] = useState<string | null>(null);
  const [assignedTo, setAssignedTo] = useState("");
  const [assignedToPredio, setAssignedToPredio] = useState("");

  // Edición rápida para admin
  const [editId, setEditId] = useState<string | null>(null);
  const [editAssignedTo, setEditAssignedTo] = useState("");
  const [editPropietario, setEditPropietario] = useState("");
  const [editPredioId, setEditPredioId] = useState("");
  const [editLoteId, setEditLoteId] = useState("");
  const [editCantidad, setEditCantidad] = useState("1");
  const [editPeso, setEditPeso] = useState("");
  const [editEstado, setEditEstado] = useState("activo");

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const isAdmin = me?.role === "admin";

  const clientesDisponibles = useMemo(() => {
    const set = new Set<string>();
    for (const a of animales) {
      if (a.propietario?.trim()) set.add(a.propietario.trim());
    }
    for (const p of predios) {
      if (p.propietario?.trim()) set.add(p.propietario.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
  }, [animales, predios]);

  const prediosFiltradosPorCliente = useMemo(() => {
    if (!fCliente) return predios;
    const prediosIdsDeAnimalesDelCliente = new Set(
      animales
        .filter((a) => (a.propietario ?? "").trim() === fCliente && a.predio_id)
        .map((a) => a.predio_id as string),
    );
    return predios.filter(
      (p) =>
        (p.propietario ?? "").trim() === fCliente || prediosIdsDeAnimalesDelCliente.has(p.id),
    );
  }, [fCliente, predios, animales]);

  const list = useMemo(() => {
    return animales.filter((a) => {
      const prop = (a.propietario ?? "").trim();
      if (fCliente === "__SIN_ASIGNAR__" && prop) return false;
      if (fCliente && fCliente !== "__SIN_ASIGNAR__" && prop !== fCliente) return false;
      if (fPredio && a.predio_id !== fPredio) return false;
      if (fLote && a.lote_id !== fLote) return false;
      return true;
    });
  }, [animales, fCliente, fPredio, fLote]);

  const totalUnidadesFiltradas = useMemo(() => {
    return list.reduce((acc, a) => acc + (a.es_lote ? Math.max(1, Number(a.cantidad ?? 1)) : 1), 0);
  }, [list]);

  const name = (arr: Record<string, any>[], id: string | null) =>
    arr.find((x) => x.id === id)?.nombre ?? "—";

  const clienteLabel = (userId: string | null) => {
    if (!userId) return "—";
    return clientesRoles.find((c) => c.user_id === userId)?.label ?? userId.slice(0, 8);
  };

  function resetAnimalForm(form?: HTMLFormElement | null) {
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

  function openEdit(a: Record<string, any>) {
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

  async function saveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editId) return;
    await runGuarded("edit-animal", async () => {
      setSaving(true);
      setErr(null);
      try {
        const cantNum = Math.max(1, Number(editCantidad) || 1);
        const pesoNum = editPeso.trim() !== "" ? Number(editPeso) : null;
        const { error } = await supabase
          .from("animales")
          .update({
            assigned_to: editAssignedTo || null,
            propietario: editPropietario.trim() || null,
            predio_id: editPredioId || null,
            lote_id: editLoteId || null,
            cantidad: cantNum,
            peso_actual: pesoNum,
            estado: editEstado,
          })
          .eq("id", editId);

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

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-animal", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const v = (k: string) => ((f.get(k) as string) || "").trim() || null;

        const payload: Record<string, unknown> = {
          codigo: v("codigo")!,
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
          assigned_to: assignedTo || null,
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
        setStatusMsg(
          res.offlineQueued
            ? "Guardado localmente (pendiente de sincronizar)"
            : "Guardado correctamente",
        );
        await qc.invalidateQueries({ queryKey: ["animales"] });
      } finally {
        setSaving(false);
      }
    });
  }

  async function savePredio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-predio", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const nombre = ((f.get("nombre") as string) || "").trim();
        const propietario = ((f.get("propietario") as string) || "").trim() || null;
        const lote = ((f.get("lote") as string) || "").trim();
        const res = await insertOfflineFirst("predios", "predios", {
          nombre,
          propietario,
          foto_url: fotoPredio,
          assigned_to: assignedToPredio || null,
        });
        if (!res.ok) {
          setErr(res.error ?? "No se pudo guardar el predio.");
          return;
        }
        if (lote && res.id) {
          await insertOfflineFirst("lotes", "lotes", {
            predio_id: res.id,
            nombre: lote,
            assigned_to: assignedToPredio || null,
          });
        }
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

  async function saveLoteInline(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    await runGuarded("inline-create-lote", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const nombre = ((f.get("nombre_lote") as string) || "").trim();
        if (!nombre) return;
        const res = await insertOfflineFirst("lotes", "lotes", {
          predio_id: predioSel || null,
          nombre,
          assigned_to: assignedTo || null,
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Inventario de ganado</h1>
          <p className="text-sm text-muted-foreground">
            {list.length} registros · {totalUnidadesFiltradas} cabezas/unidades visibles
          </p>
        </div>
        <div className="flex gap-2">
          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                setErr(null);
                setFotoPredio(null);
                setAssignedToPredio("");
                pdlg.current?.showModal();
              }}
              className="finca-surface rounded-lg border border-border px-4 py-2.5"
            >
              Nuevo predio
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              resetAnimalForm(null);
              dlg.current?.showModal();
            }}
            className="finca-surface flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground"
          >
            <Plus className="h-4 w-4" /> Animal / Lote
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {statusMsg}
          </span>
          <button type="button" onClick={() => setStatusMsg(null)} className="text-xs underline">
            Ocultar
          </button>
        </div>
      )}

      {/* Filtros en cascada: Cliente / Propietario -> Predio -> Lote */}
      <div className="flex flex-wrap items-end gap-3">
        <FieldBox label="Cliente / propietario">
          <select
            className={`${field} w-auto min-w-48`}
            value={fCliente}
            onChange={(e) => {
              setFCliente(e.target.value);
              setFPredio("");
              setFLote("");
            }}
          >
            <option value="">Todos los clientes</option>
            <option value="__SIN_ASIGNAR__">Sin asignar</option>
            {clientesDisponibles.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </FieldBox>

        <FieldBox label="Predio">
          <select
            className={`${field} w-auto min-w-44`}
            value={fPredio}
            onChange={(e) => {
              setFPredio(e.target.value);
              setFLote("");
            }}
          >
            <option value="">Todos los predios</option>
            {prediosFiltradosPorCliente.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
        </FieldBox>

        <FieldBox label="Lote">
          <select
            className={`${field} w-auto min-w-44`}
            value={fLote}
            onChange={(e) => setFLote(e.target.value)}
          >
            <option value="">Todos los lotes</option>
            {lotes
              .filter((l) => !fPredio || l.predio_id === fPredio)
              .map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nombre}
                </option>
              ))}
          </select>
        </FieldBox>

        {(fCliente || fPredio || fLote) && (
          <button
            type="button"
            onClick={() => {
              setFCliente("");
              setFPredio("");
              setFLote("");
            }}
            className="rounded-lg border border-border px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              {[
                "Foto",
                "Código",
                "Propietario",
                ...(isAdmin ? ["Usuario asignado"] : []),
                "Clase / Especie",
                "Sexo",
                "Predio",
                "Lote",
                "Cantidad",
                "Peso (kg)",
                "Estado",
                ...(isAdmin ? ["Acción"] : []),
              ].map((h) => (
                <th key={h} className="px-3 py-2.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id} className="border-t border-border transition-colors hover:bg-muted/40">
                <td className="px-3 py-2">
                  {a.foto_url ? (
                    <img
                      src={a.foto_url}
                      alt={a.codigo}
                      className="h-10 w-10 rounded-md object-cover"
                    />
                  ) : (
                    <span className="text-xs text-muted-foreground">—</span>
                  )}
                </td>
                <td className="px-3 py-2.5 font-medium">{a.codigo}</td>
                <td className="px-3">{a.propietario ?? "—"}</td>
                {isAdmin && <td className="px-3 text-xs">{clienteLabel(a.assigned_to)}</td>}
                <td className="px-3 capitalize">{a.especie}</td>
                <td className="px-3">{a.es_lote ? "Lote" : a.sexo ?? "—"}</td>
                <td className="px-3">{name(predios, a.predio_id)}</td>
                <td className="px-3">{name(lotes, a.lote_id)}</td>
                <td className="px-3">{a.es_lote ? `${a.cantidad} (grupo)` : a.cantidad ?? 1}</td>
                <td className="px-3">
                  {a.peso_actual ?? "—"}
                  {a.es_lote && a.peso_actual ? " prom." : ""}
                </td>
                <td className="px-3 capitalize">{a.estado}</td>
                {isAdmin && (
                  <td className="px-3">
                    <button
                      type="button"
                      onClick={() => openEdit(a)}
                      className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-muted"
                    >
                      <Pencil className="h-3.5 w-3.5" /> Editar
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {list.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 12 : 10} className="p-6 text-center text-muted-foreground">
                  No hay animales registrados con este filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Edición rápida para admin */}
      <dialog
        ref={edlg}
        className="m-auto w-[min(95vw,30rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50"
      >
        <form onSubmit={saveEdit} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Editar registro (Admin)</h2>

          <ClienteAssignField value={editAssignedTo} onChangeValue={setEditAssignedTo} />

          <FieldBox label="Cliente / propietario (nombre)">
            <input
              list="lista-clientes-edit"
              value={editPropietario}
              onChange={(e) => setEditPropietario(e.target.value)}
              placeholder="Nombre del cliente"
              className={field}
            />
            <datalist id="lista-clientes-edit">
              {clientesDisponibles.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </FieldBox>

          <PredioSelectField
            label="Predio"
            name=""
            emptyOptionLabel="Sin predio"
            value={editPredioId}
            onChangeValue={(id) => {
              setEditPredioId(id);
              setEditLoteId("");
            }}
          />

          <FieldBox label="Lote">
            <select
              value={editLoteId}
              onChange={(e) => setEditLoteId(e.target.value)}
              className={field}
            >
              <option value="">Sin lote</option>
              {lotes
                .filter((l) => !editPredioId || l.predio_id === editPredioId)
                .map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.nombre}
                  </option>
                ))}
            </select>
          </FieldBox>

          <div className="grid grid-cols-2 gap-3">
            <FieldBox label="Cantidad">
              <input
                type="number"
                min={1}
                value={editCantidad}
                onChange={(e) => setEditCantidad(e.target.value)}
                className={field}
              />
            </FieldBox>
            <FieldBox label="Peso (kg)">
              <input
                type="number"
                step="0.1"
                value={editPeso}
                onChange={(e) => setEditPeso(e.target.value)}
                className={field}
              />
            </FieldBox>
          </div>

          <FieldBox label="Estado">
            <select
              value={editEstado}
              onChange={(e) => setEditEstado(e.target.value)}
              className={field}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
              <option value="vendido">Vendido</option>
            </select>
          </FieldBox>

          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => edlg.current?.close()}
              className="rounded-lg border border-border px-4 py-2 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar cambios"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Modal Alta Animal / Lote */}
      <dialog
        ref={dlg}
        className="m-auto w-[min(95vw,34rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50"
      >
        <form onSubmit={save} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo registro de inventario</h2>

          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1 text-sm">
            <button
              type="button"
              onClick={() => setEsLote(false)}
              className={`rounded-md py-2 ${!esLote ? "bg-card font-medium shadow-xs" : ""}`}
            >
              Individual
            </button>
            <button
              type="button"
              onClick={() => setEsLote(true)}
              className={`rounded-md py-2 ${esLote ? "bg-card font-medium shadow-xs" : ""}`}
            >
              Lote / Grupo
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <ClienteAssignField
              value={assignedTo}
              onChangeValue={setAssignedTo}
              className="col-span-2"
            />

            <FieldBox label={esLote ? "Código del lote" : "Arete / código"} required>
              <input
                name="codigo"
                required
                placeholder={esLote ? "Ej. LOTE-PON-01" : "Ej. 1045"}
                className={field}
              />
            </FieldBox>

            {esLote && (
              <FieldBox label="Cantidad de animales" required>
                <input
                  name="cantidad"
                  type="number"
                  min={1}
                  required
                  placeholder="Ej. 30"
                  className={field}
                />
              </FieldBox>
            )}

            <FieldBox label="Nombre / descripción">
              <input name="nombre" placeholder="Opcional" className={field} />
            </FieldBox>

            <FieldBox label="Clase / especie" required>
              <select name="especie" className={field} defaultValue="bovino">
                <option value="bovino">Bovino</option>
                <option value="avicola">Avícola</option>
                <option value="caprino">Caprino</option>
                <option value="porcino">Porcino</option>
                <option value="equino">Equino</option>
                <option value="ovino">Ovino</option>
                <option value="bufalino">Bufalino</option>
              </select>
            </FieldBox>

            {!esLote && (
              <FieldBox label="Sexo">
                <select name="sexo" className={field} defaultValue="">
                  <option value="">Seleccionar</option>
                  <option value="Macho">Macho</option>
                  <option value="Hembra">Hembra</option>
                </select>
              </FieldBox>
            )}

            <FieldBox label="Raza">
              <select name="raza" className={field} defaultValue="">
                <option value="">Seleccionar raza</option>
                {RAZAS_LISTADO.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </FieldBox>

            <FieldBox label="Cliente / propietario (nombre)">
              <input name="propietario" placeholder="Nombre del cliente" className={field} />
            </FieldBox>

            <PredioSelectField
              label="Predio"
              name="predio_id"
              value={predioSel}
              onChangeValue={(id) => {
                setPredioSel(id);
                setLoteSel("");
              }}
            />

            <FieldBox label="Lote / ubicación">
              <select
                name="lote_id"
                className={field}
                value={loteSel}
                onChange={(e) => {
                  if (e.target.value === "__CREATE_LOTE__") {
                    setErr(null);
                    ldlg.current?.showModal();
                    return;
                  }
                  setLoteSel(e.target.value);
                }}
              >
                <option value="">Seleccionar lote</option>
                {lotes
                  .filter((l) => !predioSel || l.predio_id === predioSel)
                  .map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nombre}
                    </option>
                  ))}
                <option value="__CREATE_LOTE__">+ Crear nuevo lote...</option>
              </select>
            </FieldBox>

            <FieldBox label={esLote ? "Peso promedio (kg)" : "Peso actual (kg)"}>
              <input name="peso" type="number" step="0.1" placeholder="0.0" className={field} />
            </FieldBox>

            <FieldBox label="Fecha nacimiento / ingreso">
              <input name="fecha" type="date" className={field} />
            </FieldBox>

            <FieldBox label="Origen" required>
              <select
                value={origen}
                onChange={(e) =>
                  setOrigen(e.target.value as "Compra" | "Nacimiento en Finca" | "Donacion")
                }
                className={field}
              >
                <option value="Compra">Compra</option>
                <option value="Nacimiento en Finca">Nacimiento en Finca</option>
                <option value="Donacion">Donación</option>
              </select>
            </FieldBox>

            {origen === "Compra" && (
              <>
                <CopPriceField
                  label="Valor de compra (COP)"
                  value={valorCompraText}
                  onChangeValue={setValorCompraText}
                />
                <FieldBox label="Procedencia / proveedor">
                  <input
                    name="procedencia"
                    placeholder="Ej. Coyaima / Melgar / Plaza"
                    className={field}
                  />
                </FieldBox>
              </>
            )}

            <PhotoCaptureField
              label="Foto del animal o lote"
              value={fotoAnimal}
              onChangePhoto={setFotoAnimal}
              className="col-span-2"
            />
          </div>

          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => dlg.current?.close()}
              className="rounded-lg border border-border px-4 py-2 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Modal Nuevo Predio */}
      <dialog
        ref={pdlg}
        className="m-auto w-[min(95vw,28rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50"
      >
        <form onSubmit={savePredio} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo predio</h2>
          <ClienteAssignField value={assignedToPredio} onChangeValue={setAssignedToPredio} />
          <FieldBox label="Nombre del predio" required>
            <input name="nombre" required placeholder="Ej. San Miguel" className={field} />
          </FieldBox>
          <FieldBox label="Cliente / propietario (nombre)">
            <input name="propietario" placeholder="Nombre del dueño" className={field} />
          </FieldBox>
          <FieldBox label="Primer lote / ubicación (opcional)">
            <input name="lote" placeholder="Ej. Galpón Postura / Potrero 1" className={field} />
          </FieldBox>
          <PhotoCaptureField label="Foto del predio" value={fotoPredio} onChangePhoto={setFotoPredio} />
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => pdlg.current?.close()}
              className="rounded-lg border border-border px-4 py-2 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar"}
            </button>
          </div>
        </form>
      </dialog>

      {/* Modal Nuevo Lote rápido */}
      <dialog
        ref={ldlg}
        className="m-auto w-[min(95vw,24rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50"
      >
        <form onSubmit={saveLoteInline} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo lote / ubicación</h2>
          <FieldBox label="Nombre del lote o potrero" required>
            <input
              name="nombre_lote"
              required
              placeholder="Ej. Potrero 1 / Galpón Postura"
              className={field}
            />
          </FieldBox>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => ldlg.current?.close()}
              className="rounded-lg border border-border px-4 py-2 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
            >
              {saving ? "Guardando..." : "Guardar lote"}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}