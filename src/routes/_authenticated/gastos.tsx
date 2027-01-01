import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  formatCop,
  insertOfflineFirst,
  parseCopMiles,
  runGuarded,
  useGastos,
  usePredios,
} from "@/lib/finca";
import { CopPriceField, FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/gastos")({
  head: () => ({ meta: [{ title: "Gastos — MyFinca_Pro" }] }),
  component: Gastos,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

const INVERSORES_LISTADO = [
  "Daniel Arciniegas",
  "Rosario Tique",
  "Cristian Arciniegas",
  "Salomón Lozano",
  "Jaime Lozano",
  "Ovidio Lozano",
  "Elizabeth Mora",
  "Hugo Arciniegas",
];

function Gastos() {
  const qc = useQueryClient();
  const { data: predios = [] } = usePredios();
  const { data: gastos = [] } = useGastos();

  const [assignedTo, setAssignedTo] = useState("");
  const [valorText, setValorText] = useState("");
  const [metodoPago, setMetodoPago] = useState<"Efectivo" | "Transferencia">("Efectivo");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const predioNombre = (id: string | null) => predios.find((p) => p.id === id)?.nombre ?? "—";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-gasto", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const valor = parseCopMiles(valorText);
        if (valor <= 0) return setErr("Ingresa un valor válido en COP.");

        const detalle = ((f.get("detalle") as string) || "").trim();
        const inversor = ((f.get("inversor") as string) || "").trim() || null;
        const obs = ((f.get("observaciones") as string) || "").trim() || null;

        const res = await insertOfflineFirst("gastos", "gastos", {
          fecha: (f.get("fecha") as string) || new Date().toISOString().slice(0, 10),
          categoria: ((f.get("categoria") as string) || "").trim() || "Administración",
          detalle: detalle || null,
          valor,
          metodo_pago: metodoPago,
          inversor,
          observaciones: obs,
          predio_id: ((f.get("predio_id") as string) || "").trim() || null,
          foto_url: foto,
          assigned_to: assignedTo || null,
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Gastos y administración</h1>

      {msg && (
        <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" /> {msg}
          </span>
          <button type="button" onClick={() => setMsg(null)} className="text-xs underline">
            Ocultar
          </button>
        </div>
      )}
      {err && <p className="text-sm text-destructive">{err}</p>}

      <form
        onSubmit={save}
        className="finca-surface grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <ClienteAssignField
          value={assignedTo}
          onChangeValue={setAssignedTo}
          className="sm:col-span-2 lg:col-span-4"
        />

        <FieldBox label="Fecha" required>
          <input
            name="fecha"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className={field}
          />
        </FieldBox>

        <PredioSelectField />

        <FieldBox label="Categoría" required>
          <select name="categoria" className={field} defaultValue="Concentrados">
            <option value="Concentrados">Concentrados</option>
            <option value="Insumos / Sal">Insumos / Sal</option>
            <option value="Transporte / Fletes">Transporte / Fletes</option>
            <option value="Herramientas / Equipos">Herramientas / Equipos</option>
            <option value="Mantenimiento / Combustible">Mantenimiento / Combustible</option>
            <option value="Administración">Administración</option>
          </select>
        </FieldBox>

        <CopPriceField
          label="Valor (COP)"
          value={valorText}
          onChangeValue={setValorText}
          required
        />

        <FieldBox label="Detalle del gasto" required className="sm:col-span-2">
          <input
            name="detalle"
            required
            placeholder="Ej. 1 bulto concentrado postura / Viaje vacas"
            className={field}
          />
        </FieldBox>

        <FieldBox label="Método de pago" required>
          <select
            value={metodoPago}
            onChange={(e) => setMetodoPago(e.target.value as "Efectivo" | "Transferencia")}
            className={field}
          >
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
          </select>
        </FieldBox>

        <FieldBox label="Inversor / responsable">
          <select name="inversor" className={field} defaultValue="">
            <option value="">Seleccionar inversor</option>
            {INVERSORES_LISTADO.map((inv) => (
              <option key={inv} value={inv}>
                {inv}
              </option>
            ))}
          </select>
        </FieldBox>

        <FieldBox label="Observaciones" className="sm:col-span-2 lg:col-span-4">
          <input
            name="observaciones"
            placeholder="Ej. Envío contraentrega / 60 vaquero"
            className={field}
          />
        </FieldBox>

        <PhotoCaptureField
          label="Foto factura / recibo"
          value={foto}
          onChangePhoto={setFoto}
          className="sm:col-span-2 lg:col-span-4"
        />

        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Registrar gasto"}
          </button>
        </div>
      </form>

      <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Foto</th>
              <th className="px-3 py-2.5">Fecha</th>
              <th className="px-3 py-2.5">Predio</th>
              <th className="px-3 py-2.5">Categoría / Detalle</th>
              <th className="px-3 py-2.5">Inversor</th>
              <th className="px-3 py-2.5">Método</th>
              <th className="px-3 py-2.5">Valor</th>
            </tr>
          </thead>
          <tbody>
            {gastos.map((g) => (
              <tr key={g.id} className="border-t border-border">
                <td className="px-3 py-2">
                  {g.foto_url ? (
                    <img
                      src={g.foto_url}
                      alt={g.categoria}
                      className="h-9 w-9 rounded object-cover"
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5">{g.fecha}</td>
                <td className="px-3">{predioNombre(g.predio_id)}</td>
                <td className="px-3">
                  <span className="font-medium">{g.categoria}</span>
                  {g.detalle ? ` · ${g.detalle}` : ""}
                </td>
                <td className="px-3">{g.inversor ?? "—"}</td>
                <td className="px-3">{g.metodo_pago ?? "—"}</td>
                <td className="px-3 font-medium">{formatCop(g.valor)}</td>
              </tr>
            ))}
            {gastos.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  Sin gastos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}