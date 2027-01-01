import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  insertOfflineFirst,
  runGuarded,
  usePredios,
  useProduccionHuevos,
  useProduccionLeche,
} from "@/lib/finca";
import { FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/produccion")({
  head: () => ({ meta: [{ title: "Producción — MyFinca_Pro" }] }),
  component: Produccion,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

function Produccion() {
  const qc = useQueryClient();
  const { data: predios = [] } = usePredios();
  const { data: huevos = [] } = useProduccionHuevos();
  const { data: leche = [] } = useProduccionLeche();

  const [tipoRegistro, setTipoRegistro] = useState<"Avicola" | "Leche">("Avicola");
  const [assignedTo, setAssignedTo] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const predioNombre = (id: string | null) => predios.find((p) => p.id === id)?.nombre ?? "—";

  async function saveProduccion(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-produccion", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const fecha = (f.get("fecha") as string) || new Date().toISOString().slice(0, 10);
        const predioId = ((f.get("predio_id") as string) || "").trim() || null;
        const assignedUserId = assignedTo || null;

        if (tipoRegistro === "Avicola") {
          const cantidad = Math.max(0, Number(f.get("cantidad_huevos") ?? 0));
          const observaciones = ((f.get("observaciones_huevos") as string) || "").trim() || null;
          const res = await insertOfflineFirst("produccion_huevos", "produccion_huevos", {
            fecha,
            cantidad,
            predio_id: predioId,
            observaciones,
            foto_url: foto,
            assigned_to: assignedUserId,
          });
          if (!res.ok) return setErr(res.error ?? "Error al guardar recolección de huevos.");
          await qc.invalidateQueries({ queryKey: ["produccion_huevos"] });
        } else {
          const litros = Math.max(0, Number(f.get("litros") ?? 0));
          const kilosRaw = ((f.get("kilos_leche") as string) || "").trim();
          const turno = (f.get("turno") as string) || "mañana";
          const res = await insertOfflineFirst("produccion_leche", "produccion_leche", {
            fecha,
            turno,
            litros,
            kilos_leche: kilosRaw ? Number(kilosRaw) : null,
            predio_id: predioId,
            foto_url: foto,
            assigned_to: assignedUserId,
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Producción diaria</h1>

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
        onSubmit={saveProduccion}
        className="finca-surface space-y-4 rounded-xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Nuevo registro de producción</h2>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 text-sm">
            <button
              type="button"
              onClick={() => setTipoRegistro("Avicola")}
              className={`rounded-md px-4 py-1.5 ${
                tipoRegistro === "Avicola" ? "bg-card font-medium shadow-xs" : ""
              }`}
            >
              Avícola (Huevos)
            </button>
            <button
              type="button"
              onClick={() => setTipoRegistro("Leche")}
              className={`rounded-md px-4 py-1.5 ${
                tipoRegistro === "Leche" ? "bg-card font-medium shadow-xs" : ""
              }`}
            >
              Ordeño / Leche
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <ClienteAssignField
            value={assignedTo}
            onChangeValue={setAssignedTo}
            className="sm:col-span-2 lg:col-span-3"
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

          {tipoRegistro === "Avicola" ? (
            <>
              <FieldBox label="Cantidad de huevos" required>
                <input
                  name="cantidad_huevos"
                  type="number"
                  min={1}
                  required
                  placeholder="Ej. 25"
                  className={field}
                />
              </FieldBox>
              <FieldBox label="Observaciones / rotos" className="sm:col-span-2 lg:col-span-3">
                <input
                  name="observaciones_huevos"
                  placeholder="Ej. 1 roto / 2 rotos"
                  className={field}
                />
              </FieldBox>
            </>
          ) : (
            <>
              <FieldBox label="Litros de leche" required>
                <input
                  name="litros"
                  type="number"
                  step="0.1"
                  min={0.1}
                  required
                  placeholder="0.0"
                  className={field}
                />
              </FieldBox>
              <FieldBox label="Turno de ordeño" required>
                <select name="turno" className={field} defaultValue="mañana">
                  <option value="mañana">Mañana</option>
                  <option value="tarde">Tarde</option>
                </select>
              </FieldBox>
              <FieldBox label="Kilos de leche (opcional)">
                <input
                  name="kilos_leche"
                  type="number"
                  step="0.1"
                  placeholder="0.0"
                  className={field}
                />
              </FieldBox>
            </>
          )}

          <PhotoCaptureField
            label={tipoRegistro === "Avicola" ? "Foto recolección / galpón" : "Foto del ordeño"}
            value={foto}
            onChangePhoto={setFoto}
            className="sm:col-span-2 lg:col-span-3"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar producción"}
        </button>
      </form>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Foto</th>
                <th className="px-3 py-2.5">Fecha</th>
                <th className="px-3 py-2.5">Predio</th>
                <th className="px-3 py-2.5">Huevos</th>
                <th className="px-3 py-2.5">Observaciones</th>
              </tr>
            </thead>
            <tbody>
              {huevos.map((h) => (
                <tr key={h.id} className="border-t border-border">
                  <td className="px-3 py-2">
                    {h.foto_url ? (
                      <img
                        src={h.foto_url}
                        alt="Huevos"
                        className="h-9 w-9 rounded object-cover"
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5">{h.fecha}</td>
                  <td className="px-3">{predioNombre(h.predio_id)}</td>
                  <td className="px-3 font-medium">{h.cantidad}</td>
                  <td className="px-3">{h.observaciones ?? "—"}</td>
                </tr>
              ))}
              {huevos.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-muted-foreground">
                    Sin registros de huevos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left text-muted-foreground">
              <tr>
                <th className="px-3 py-2.5">Foto</th>
                <th className="px-3 py-2.5">Fecha</th>
                <th className="px-3 py-2.5">Turno</th>
                <th className="px-3 py-2.5">Predio</th>
                <th className="px-3 py-2.5">Litros</th>
              </tr>
            </thead>
            <tbody>
              {leche.map((l) => (
                <tr key={l.id} className="border-t border-border">
                  <td className="px-3 py-2">
                    {l.foto_url ? (
                      <img
                        src={l.foto_url}
                        alt="Ordeño"
                        className="h-9 w-9 rounded object-cover"
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5">{l.fecha}</td>
                  <td className="px-3 capitalize">{l.turno}</td>
                  <td className="px-3">{predioNombre(l.predio_id)}</td>
                  <td className="px-3 font-medium">{l.litros} L</td>
                </tr>
              ))}
              {leche.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-muted-foreground">
                    Sin registros de leche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}