import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { insertOfflineFirst, runGuarded, usePredios } from "@/lib/finca";
import { FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";
export const CREATE_PREDIO_OPTION = "__CREATE_PREDIO__";

interface PredioSelectFieldProps {
  label?: string;
  name?: string;
  value?: string;
  onChangeValue?: (predioId: string) => void;
  emptyOptionLabel?: string;
  required?: boolean;
  className?: string;
}

export function PredioSelectField({
  label = "Predio",
  name = "predio_id",
  value,
  onChangeValue,
  emptyOptionLabel = "Seleccionar predio",
  required,
  className,
}: PredioSelectFieldProps) {
  const qc = useQueryClient();
  const { data: predios = [] } = usePredios();
  const dlg = useRef<HTMLDialogElement>(null);

  const [internalVal, setInternalVal] = useState("");
  const currentVal = value !== undefined ? value : internalVal;

  const [assignedTo, setAssignedTo] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  function setSelected(id: string) {
    if (value === undefined) setInternalVal(id);
    onChangeValue?.(id);
  }

  function handleSelectChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const val = e.target.value;
    if (val === CREATE_PREDIO_OPTION) {
      setErr(null);
      setFoto(null);
      setAssignedTo("");
      dlg.current?.showModal();
      return;
    }
    setSelected(val);
  }

  async function handleCreatePredio(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    e.stopPropagation();
    const form = e.currentTarget;
    await runGuarded("inline-create-predio", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const nombre = ((f.get("nombre") as string) || "").trim();
        const propietario = ((f.get("propietario") as string) || "").trim() || null;
        const primerLote = ((f.get("lote") as string) || "").trim();

        const res = await insertOfflineFirst("predios", "predios", {
          nombre,
          propietario,
          foto_url: foto,
          assigned_to: assignedTo || null,
        });

        if (!res.ok || !res.id) {
          setErr(res.error ?? "No se pudo guardar el predio.");
          return;
        }

        if (primerLote) {
          await insertOfflineFirst("lotes", "lotes", {
            predio_id: res.id,
            nombre: primerLote,
            assigned_to: assignedTo || null,
          });
        }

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

  return (
    <>
      <FieldBox label={label} required={required} className={className}>
        <select
          name={name}
          required={required}
          value={currentVal}
          onChange={handleSelectChange}
          className={field}
        >
          <option value="">{emptyOptionLabel}</option>
          {predios.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nombre}
            </option>
          ))}
          <option value={CREATE_PREDIO_OPTION}>+ Crear nuevo predio...</option>
        </select>
      </FieldBox>

      <dialog
        ref={dlg}
        className="m-auto w-[min(95vw,28rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50"
      >
        <form onSubmit={handleCreatePredio} className="space-y-3 p-5">
          <h2 className="text-lg font-semibold">Nuevo predio</h2>
          <ClienteAssignField value={assignedTo} onChangeValue={setAssignedTo} />
          <FieldBox label="Nombre del predio" required>
            <input name="nombre" required placeholder="Ej. San Miguel" className={field} />
          </FieldBox>
          <FieldBox label="Cliente / propietario (nombre)">
            <input name="propietario" placeholder="Nombre del dueño" className={field} />
          </FieldBox>
          <FieldBox label="Primer lote / ubicación (opcional)">
            <input name="lote" placeholder="Ej. Galpón Postura / Potrero 1" className={field} />
          </FieldBox>
          <PhotoCaptureField label="Foto del predio" value={foto} onChangePhoto={setFoto} />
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
              {saving ? "Guardando..." : "Guardar predio"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}