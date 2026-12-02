import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAnimales, useLotes, usePredios, useRole } from "@/lib/finca";

export const Route = createFileRoute("/_authenticated/inventario")({
  head: () => ({ meta: [{ title: "Inventario — MyFinca_Pro" }, { name: "description", content: "Inventario de ganado." }] }),
  component: Inventario,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5";

function Inventario() {
  const qc = useQueryClient();
  const { data: me } = useRole();
  const { data: animales = [] } = useAnimales();
  const { data: predios = [] } = usePredios();
  const { data: lotes = [] } = useLotes();
  const [fPredio, setFPredio] = useState("");
  const [fLote, setFLote] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);
  const pdlg = useRef<HTMLDialogElement>(null);
  const [predioSel, setPredioSel] = useState("");
  const [esLote, setEsLote] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const list = animales.filter((a) => (!fPredio || a.predio_id === fPredio) && (!fLote || a.lote_id === fLote));
  const name = (arr: { id: string; nombre: string }[], id: string | null) => arr.find((x) => x.id === id)?.nombre ?? "—";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => (f.get(k) as string) || null;
    const { error } = await supabase.from("animales").insert({
      codigo: v("codigo")!, nombre: v("nombre"), especie: v("especie") ?? "bovino", raza: v("raza"),
      sexo: v("sexo"), propietario: v("propietario"), predio_id: v("predio_id"), lote_id: v("lote_id"),
      peso_actual: v("peso") ? Number(v("peso")) : null,
      es_lote: esLote, cantidad: esLote ? Math.max(1, Number(v("cantidad") ?? 1)) : 1, fecha_nacimiento: v("fecha"),
    });
    if (error) return setErr(error.message);
    e.currentTarget.reset(); setErr(null); setEsLote(false); dlg.current?.close();
    qc.invalidateQueries({ queryKey: ["animales"] });
  }

  async function savePredio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const { data, error } = await supabase.from("predios").insert({ nombre: f.get("nombre") as string, propietario: (f.get("propietario") as string) || null }).select().single();
    if (error) return setErr(error.message);
    const lote = f.get("lote") as string;
    if (lote) await supabase.from("lotes").insert({ predio_id: data.id, nombre: lote });
    e.currentTarget.reset(); pdlg.current?.close();
    qc.invalidateQueries({ queryKey: ["predios"] }); qc.invalidateQueries({ queryKey: ["lotes"] });
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Inventario de ganado</h1>
        <div className="flex gap-2">
          {me?.role === "admin" && <button onClick={() => pdlg.current?.showModal()} className="rounded-lg border border-border px-4 py-2.5">Nuevo predio</button>}
          <button onClick={() => dlg.current?.showModal()} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground"><Plus className="h-4 w-4" /> Animal</button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <select className={`${field} w-auto`} value={fPredio} onChange={(e) => { setFPredio(e.target.value); setFLote(""); }}>
          <option value="">Todos los predios</option>
          {predios.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
        </select>
        <select className={`${field} w-auto`} value={fLote} onChange={(e) => setFLote(e.target.value)}>
          <option value="">Todos los lotes</option>
          {lotes.filter((l) => !fPredio || l.predio_id === fPredio).map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>{["Código", "Nombre", "Especie", "Sexo", "Predio", "Lote", "Cantidad", "Peso (kg)", "Estado"].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id} className="border-t border-border">
                <td className="px-3 py-2.5 font-medium">{a.codigo}</td><td className="px-3">{a.nombre ?? "—"}</td>
                <td className="px-3 capitalize">{a.especie}</td><td className="px-3">{a.sexo ?? "—"}</td>
                <td className="px-3">{name(predios, a.predio_id)}</td><td className="px-3">{name(lotes, a.lote_id)}</td>
                <td className="px-3">{a.es_lote ? `${a.cantidad} (grupo)` : 1}</td><td className="px-3">{a.peso_actual ?? "—"}{a.es_lote && a.peso_actual ? " prom." : ""}</td><td className="px-3 capitalize">{a.estado}</td>
              </tr>
            ))}
            {list.length === 0 && <tr><td colSpan={9} className="p-6 text-center text-muted-foreground">No hay animales registrados.</td></tr>}
          </tbody>
        </table>
      </div>

      <dialog ref={dlg} className="m-auto w-[min(95vw,32rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50">
        <form onSubmit={save} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo animal</h2>
          <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1 text-sm">
            <button type="button" onClick={() => setEsLote(false)} className={`rounded-md py-2 ${!esLote ? "bg-card font-medium shadow-xs" : ""}`}>Individual</button>
            <button type="button" onClick={() => setEsLote(true)} className={`rounded-md py-2 ${esLote ? "bg-card font-medium shadow-xs" : ""}`}>Por grupo / lote</button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input name="codigo" required placeholder={esLote ? "Código del grupo *" : "Arete / chapeta *"} className={field} />
            {esLote && <input name="cantidad" type="number" min={1} required placeholder="Cantidad de animales *" className={field} />}
            <input name="nombre" placeholder="Nombre" className={field} />
            <select name="especie" className={field}><option value="bovino">Bovino</option><option value="avicola">Avícola</option><option value="porcino">Porcino</option><option value="caprino">Caprino (chivos)</option><option value="equino">Equino</option></select>
            <select name="sexo" className={field}><option value="">Sexo</option><option>Macho</option><option>Hembra</option></select>
            <input name="raza" placeholder="Raza" className={field} />
            <input name="propietario" placeholder="Propietario" className={field} />
            <select name="predio_id" className={field} value={predioSel} onChange={(e) => setPredioSel(e.target.value)}>
              <option value="">Predio</option>{predios.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
            <select name="lote_id" className={field}>
              <option value="">Lote</option>{lotes.filter((l) => l.predio_id === predioSel).map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
            </select>
            <input name="peso" type="number" step="0.1" placeholder={esLote ? "Peso promedio kg" : "Peso kg"} className={field} />
            <input name="fecha" type="date" className={field} />
          </div>
          {err && <p className="text-sm text-destructive">{err}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dlg.current?.close()} className="rounded-lg border border-border px-4 py-2">Cancelar</button>
            <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">Guardar</button>
          </div>
        </form>
      </dialog>

      <dialog ref={pdlg} className="m-auto w-[min(95vw,26rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50">
        <form onSubmit={savePredio} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo predio</h2>
          <input name="nombre" required placeholder="Nombre del predio *" className={field} />
          <input name="propietario" placeholder="Propietario" className={field} />
          <input name="lote" placeholder="Primer lote (opcional)" className={field} />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => pdlg.current?.close()} className="rounded-lg border border-border px-4 py-2">Cancelar</button>
            <button className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">Guardar</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
