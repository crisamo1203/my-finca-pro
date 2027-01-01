import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  insertOfflineFirst,
  runGuarded,
  useAnimales,
  usePesajes,
  usePredios,
} from "@/lib/finca";
import { FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/ceba")({
  head: () => ({ meta: [{ title: "Ceba y GMD — MyFinca_Pro" }] }),
  component: Ceba,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

function Ceba() {
  const qc = useQueryClient();
  const { data: pesajes = [] } = usePesajes();
  const { data: animales = [] } = useAnimales();
  const { data: predios = [] } = usePredios();

  const [assignedTo, setAssignedTo] = useState("");
  const [animalSel, setAnimalSel] = useState("");
  const [fechaPesaje, setFechaPesaje] = useState(() => new Date().toISOString().slice(0, 10));
  const [pesoInicial, setPesoInicial] = useState("");
  const [pesoActual, setPesoActual] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const ultimoPesajeAnimal = animalSel
    ? pesajes.find((p) => p.animal_id === animalSel)
    : undefined;

  function handleSelectAnimal(id: string) {
    setAnimalSel(id);
    const prev = id ? pesajes.find((p) => p.animal_id === id) : undefined;
    if (prev) {
      setPesoInicial(String(prev.peso_kg));
    } else {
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
    const d1 = new Date(`${ultimoPesajeAnimal.fecha}T00:00:00`).getTime();
    const d2 = new Date(`${fechaPesaje}T00:00:00`).getTime();
    return Math.max(0, Math.round((d2 - d1) / 86_400_000));
  })();

  const gmdKgDia =
    tieneCalculo && diasTranscurridos > 0
      ? Number(((pAct - pIni) / diasTranscurridos).toFixed(3))
      : null;

  const animalNombre = (id: string) => {
    const a = animales.find((x) => x.id === id);
    return a ? `${a.codigo}${a.nombre ? ` — ${a.nombre}` : ""}` : id;
  };
  const predioNombre = (id: string | null) => predios.find((p) => p.id === id)?.nombre ?? "—";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-pesaje", async () => {
      setSaving(true);
      setErr(null);
      try {
        if (!animalSel) return setErr("Selecciona un animal o lote.");
        if (!pesoActual || Number(pesoActual) <= 0) {
          return setErr("Ingresa un peso actual válido.");
        }

        const f = new FormData(form);
        const predioId = ((f.get("predio_id") as string) || "").trim() || null;
        const observacion = ((f.get("observacion") as string) || "").trim() || null;

        const res = await insertOfflineFirst("pesajes", "pesajes", {
          animal_id: animalSel,
          predio_id: predioId,
          fecha: fechaPesaje || new Date().toISOString().slice(0, 10),
          peso_kg: Number(pesoActual),
          peso_inicial: pesoInicial !== "" ? Number(pesoInicial) : null,
          diferencia_kg: diferenciaKg,
          gmd_kg_dia: gmdKgDia,
          observacion,
          foto_url: foto,
          assigned_to: assignedTo || null,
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

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ceba, pesajes y GMD</h1>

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

        <FieldBox label="Animal / lote" required className="sm:col-span-2">
          <select
            required
            className={field}
            value={animalSel}
            onChange={(e) => handleSelectAnimal(e.target.value)}
          >
            <option value="">Seleccionar animal o lote</option>
            {animales.map((a) => (
              <option key={a.id} value={a.id}>
                {a.codigo} {a.nombre ? `— ${a.nombre}` : ""}
              </option>
            ))}
          </select>
        </FieldBox>

        <FieldBox label="Fecha de pesaje" required>
          <input
            type="date"
            value={fechaPesaje}
            onChange={(e) => setFechaPesaje(e.target.value)}
            className={field}
          />
        </FieldBox>

        <PredioSelectField />

        <FieldBox label="Peso inicial / anterior (kg)">
          <input
            type="number"
            step="0.1"
            value={pesoInicial}
            onChange={(e) => setPesoInicial(e.target.value)}
            placeholder="0.0"
            className={field}
          />
        </FieldBox>

        <FieldBox label="Peso actual (kg)" required>
          <input
            type="number"
            step="0.1"
            min={0.1}
            required
            value={pesoActual}
            onChange={(e) => setPesoActual(e.target.value)}
            placeholder="0.0"
            className={field}
          />
        </FieldBox>

        {tieneCalculo && (
          <div className="rounded-lg border border-border bg-muted/50 px-3.5 py-2.5 text-sm sm:col-span-2">
            <span className="text-xs font-medium text-muted-foreground">
              Cálculo automático (Ceba / GMD)
            </span>
            <p className="mt-0.5 font-semibold">
              Diferencia: {diferenciaKg! >= 0 ? `+${diferenciaKg} kg` : `${diferenciaKg} kg`}
              {gmdKgDia !== null ? ` · GMD: ${gmdKgDia} kg/día (${diasTranscurridos} días)` : ""}
            </p>
          </div>
        )}

        <FieldBox label="Observación / movimiento" className="sm:col-span-2 lg:col-span-4">
          <input
            name="observacion"
            placeholder="Ej. Cambio de potrero / Marca / Observación de ceba"
            className={field}
          />
        </FieldBox>

        <PhotoCaptureField
          label="Foto del pesaje"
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
            {saving ? "Guardando..." : "Guardar pesaje"}
          </button>
        </div>
      </form>

      <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Foto</th>
              <th className="px-3 py-2.5">Fecha</th>
              <th className="px-3 py-2.5">Animal / Lote</th>
              <th className="px-3 py-2.5">Predio</th>
              <th className="px-3 py-2.5">Peso inicial</th>
              <th className="px-3 py-2.5">Peso actual</th>
              <th className="px-3 py-2.5">Diferencia</th>
              <th className="px-3 py-2.5">GMD</th>
            </tr>
          </thead>
          <tbody>
            {pesajes.map((p) => {
              const dif =
                p.diferencia_kg ??
                (p.peso_inicial != null ? Number((p.peso_kg - p.peso_inicial).toFixed(2)) : null);
              return (
                <tr key={p.id} className="border-t border-border">
                  <td className="px-3 py-2">
                    {p.foto_url ? (
                      <img
                        src={p.foto_url}
                        alt="Pesaje"
                        className="h-9 w-9 rounded object-cover"
                      />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-3 py-2.5">{p.fecha}</td>
                  <td className="px-3 font-medium">{animalNombre(p.animal_id)}</td>
                  <td className="px-3">{predioNombre(p.predio_id)}</td>
                  <td className="px-3">{p.peso_inicial != null ? `${p.peso_inicial} kg` : "—"}</td>
                  <td className="px-3 font-medium">{p.peso_kg} kg</td>
                  <td className="px-3">{dif != null ? `${dif >= 0 ? "+" : ""}${dif} kg` : "—"}</td>
                  <td className="px-3">{p.gmd_kg_dia != null ? `${p.gmd_kg_dia} kg/d` : "—"}</td>
                </tr>
              );
            })}
            {pesajes.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-muted-foreground">
                  Sin pesajes registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}