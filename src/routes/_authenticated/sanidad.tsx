import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  insertOfflineFirst,
  runGuarded,
  useAnimales,
  usePredios,
  useSanidad,
} from "@/lib/finca";
import { FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/sanidad")({
  head: () => ({ meta: [{ title: "Sanidad — MyFinca_Pro" }] }),
  component: Sanidad,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

function Sanidad() {
  const qc = useQueryClient();
  const { data: sanidad = [] } = useSanidad();
  const { data: animales = [] } = useAnimales();
  const { data: predios = [] } = usePredios();

  const [tipoEvento, setTipoEvento] = useState<
    "Vacunacion" | "Purga" | "Aftosa" | "Marcación" | "Tratamiento"
  >("Vacunacion");
  const [assignedTo, setAssignedTo] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const esMarcacion = tipoEvento === "Marcación";
  const animalLabel = (id: string | null) => {
    const a = animales.find((x) => x.id === id);
    return a ? `${a.codigo}${a.nombre ? ` — ${a.nombre}` : ""}` : "—";
  };
  const predioLabel = (id: string | null) => predios.find((p) => p.id === id)?.nombre ?? "—";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-sanidad", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const v = (k: string) => ((f.get(k) as string) || "").trim() || null;
        const retiro = v("dias_retiro") ? Math.max(0, Number(v("dias_retiro"))) : 0;

        const res = await insertOfflineFirst("sanidad", "sanidad", {
          animal_id: v("animal_id"),
          predio_id: v("predio_id"),
          tipo: tipoEvento,
          producto: v("producto") ?? (esMarcacion ? "Marcación" : null),
          responsable: v("responsable"),
          fecha_aplicacion: (f.get("fecha") as string) || new Date().toISOString().slice(0, 10),
          proxima_cita: v("proxima_cita"),
          dias_retiro: retiro,
          foto_url: foto,
          assigned_to: assignedTo || null,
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Sanidad y controles</h1>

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

        <FieldBox label="Tipo de registro" required>
          <select
            value={tipoEvento}
            onChange={(e) =>
              setTipoEvento(
                e.target.value as
                  | "Vacunacion"
                  | "Purga"
                  | "Aftosa"
                  | "Marcación"
                  | "Tratamiento",
              )
            }
            className={field}
          >
            <option value="Vacunacion">Vacunación</option>
            <option value="Purga">Purga</option>
            <option value="Aftosa">Aftosa</option>
            <option value="Marcación">Marcación</option>
            <option value="Tratamiento">Tratamiento</option>
          </select>
        </FieldBox>

        <FieldBox label="Animal / lote">
          <select name="animal_id" className={field} defaultValue="">
            <option value="">Seleccionar animal o lote</option>
            {animales.map((a) => (
              <option key={a.id} value={a.id}>
                {a.codigo} {a.nombre ? `— ${a.nombre}` : ""}
              </option>
            ))}
          </select>
        </FieldBox>

        <PredioSelectField />

        <FieldBox label="Fecha" required>
          <input
            name="fecha"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className={field}
          />
        </FieldBox>

        <FieldBox
          label={esMarcacion ? "Marca / hierro / detalle (opcional)" : "Medicamento / vacuna"}
          required={!esMarcacion}
        >
          <input
            name="producto"
            required={!esMarcacion}
            placeholder={
              esMarcacion ? "Ej. Marca Salomón / Hierro 04" : "Ej. Aftosa / Valper / Cerovem"
            }
            className={field}
          />
        </FieldBox>

        <FieldBox label="Veterinario / aplicado por">
          <input name="responsable" placeholder="Ej. Orlando Pamo / Eduardo" className={field} />
        </FieldBox>

        <FieldBox label="Próxima cita / refuerzo">
          <input name="proxima_cita" type="date" className={field} />
        </FieldBox>

        {!esMarcacion && (
          <FieldBox label="Días de retiro (opcional)">
            <input
              name="dias_retiro"
              type="number"
              min={0}
              defaultValue={0}
              placeholder="0"
              className={field}
            />
          </FieldBox>
        )}

        <PhotoCaptureField
          label="Foto soporte / aplicación"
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
            {saving ? "Guardando..." : "Guardar registro"}
          </button>
        </div>
      </form>

      <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Foto</th>
              <th className="px-3 py-2.5">Fecha</th>
              <th className="px-3 py-2.5">Tipo</th>
              <th className="px-3 py-2.5">Animal / Lote</th>
              <th className="px-3 py-2.5">Predio</th>
              <th className="px-3 py-2.5">Medicamento / Detalle</th>
              <th className="px-3 py-2.5">Responsable</th>
              <th className="px-3 py-2.5">Próxima cita</th>
            </tr>
          </thead>
          <tbody>
            {sanidad.map((s) => (
              <tr key={s.id} className="border-t border-border">
                <td className="px-3 py-2">
                  {s.foto_url ? (
                    <img
                      src={s.foto_url}
                      alt={s.tipo}
                      className="h-9 w-9 rounded object-cover"
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5">{s.fecha_aplicacion}</td>
                <td className="px-3 font-medium">{s.tipo}</td>
                <td className="px-3">{animalLabel(s.animal_id)}</td>
                <td className="px-3">{predioLabel(s.predio_id)}</td>
                <td className="px-3">{s.producto ?? "—"}</td>
                <td className="px-3">{s.responsable ?? "—"}</td>
                <td className="px-3">{s.proxima_cita ?? "—"}</td>
              </tr>
            ))}
            {sanidad.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-muted-foreground">
                  Sin registros sanitarios.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}