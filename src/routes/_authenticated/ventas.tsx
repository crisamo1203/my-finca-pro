import { createFileRoute } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import {
  formatCop,
  insertOfflineFirst,
  parseCopMiles,
  runGuarded,
  useVentas,
} from "@/lib/finca";
import { CopPriceField, FieldBox, PhotoCaptureField } from "@/components/FieldBox";
import { ClienteAssignField } from "@/components/ClienteAssignField";
import { PredioSelectField } from "@/components/PredioSelectField";

export const Route = createFileRoute("/_authenticated/ventas")({
  head: () => ({ meta: [{ title: "Ventas — MyFinca_Pro" }] }),
  component: Ventas,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

function Ventas() {
  const qc = useQueryClient();
  const { data: ventas = [] } = useVentas();

  const [tipoVenta, setTipoVenta] = useState<"Cubeta" | "Carne Libra" | "Animal">("Cubeta");
  const [metodoPago, setMetodoPago] = useState<"Efectivo" | "Transferencia" | "Credito" | "Debe">(
    "Efectivo",
  );
  const [assignedTo, setAssignedTo] = useState("");
  const [totalText, setTotalText] = useState("");
  const [saldoPendienteText, setSaldoPendienteText] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const esFiadoOCredito = metodoPago === "Debe" || metodoPago === "Credito";
  const unidadPlaceholder =
    tipoVenta === "Carne Libra"
      ? "Ej. 10 libras"
      : tipoVenta === "Cubeta"
        ? "Ej. 2 cubetas"
        : "Ej. 1 animal / arete";

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    await runGuarded("save-venta", async () => {
      setSaving(true);
      setErr(null);
      try {
        const f = new FormData(form);
        const total = parseCopMiles(totalText);
        if (total <= 0) return setErr("Ingresa un valor total válido en COP.");

        const saldoPendiente = esFiadoOCredito ? parseCopMiles(saldoPendienteText) : 0;
        if (esFiadoOCredito && saldoPendiente > total) {
          return setErr("El saldo pendiente no puede ser mayor al valor total de la venta.");
        }

        const conceptoBase = ((f.get("concepto") as string) || "").trim();
        const detalleCant = ((f.get("detalle_cantidad") as string) || "").trim();
        const conceptoFinal = detalleCant
          ? `${conceptoBase || tipoVenta} (${detalleCant})`
          : conceptoBase || tipoVenta;

        const comprador = esFiadoOCredito
          ? ((f.get("comprador") as string) || "").trim() || null
          : null;
        const obsUser = ((f.get("observaciones") as string) || "").trim();
        const resumenCartera =
          esFiadoOCredito && comprador
            ? `Cliente/Deudor: ${comprador}${saldoPendiente > 0 ? ` · Debe: ${formatCop(saldoPendiente)}` : ""}`
            : esFiadoOCredito && saldoPendiente > 0
              ? `Debe: ${formatCop(saldoPendiente)}`
              : "";

        const observaciones =
          [resumenCartera, obsUser].filter(Boolean).join(" | ") || null;

        const res = await insertOfflineFirst("ventas", "ventas", {
          fecha: (f.get("fecha") as string) || new Date().toISOString().slice(0, 10),
          concepto: conceptoFinal,
          cantidad: Math.max(1, Number(f.get("cantidad") ?? 1)),
          valor_unitario: total,
          total,
          predio_id: ((f.get("predio_id") as string) || "").trim() || null,
          tipo_venta: tipoVenta,
          metodo_pago: metodoPago,
          comprador,
          saldo_pendiente: saldoPendiente,
          observaciones,
          foto_url: foto,
          assigned_to: assignedTo || null,
        });
        if (!res.ok) return setErr(res.error ?? "No se pudo guardar la venta.");

        form.reset();
        setAssignedTo("");
        setTotalText("");
        setSaldoPendienteText("");
        setFoto(null);
        setMsg("Guardado correctamente");
        await qc.invalidateQueries({ queryKey: ["ventas"] });
      } finally {
        setSaving(false);
      }
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ventas</h1>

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

        <FieldBox label="Tipo de venta" required>
          <select
            value={tipoVenta}
            onChange={(e) =>
              setTipoVenta(e.target.value as "Cubeta" | "Carne Libra" | "Animal")
            }
            className={field}
          >
            <option value="Cubeta">Cubeta</option>
            <option value="Carne Libra">Carne Libra</option>
            <option value="Animal">Animal</option>
          </select>
        </FieldBox>

        <FieldBox label="Método de pago" required>
          <select
            value={metodoPago}
            onChange={(e) =>
              setMetodoPago(
                e.target.value as "Efectivo" | "Transferencia" | "Credito" | "Debe",
              )
            }
            className={field}
          >
            <option value="Efectivo">Efectivo</option>
            <option value="Transferencia">Transferencia</option>
            <option value="Debe">Debe (Fiado)</option>
            <option value="Credito">Crédito</option>
          </select>
        </FieldBox>

        <FieldBox label="Concepto / producto">
          <input
            name="concepto"
            placeholder="Ej. Huevos ponedora / Carne caprino"
            className={field}
          />
        </FieldBox>

        <FieldBox label="Detalle / unidad">
          <input name="detalle_cantidad" placeholder={unidadPlaceholder} className={field} />
        </FieldBox>

        <FieldBox label="Unidades / cantidad" required>
          <input
            name="cantidad"
            type="number"
            min={1}
            defaultValue={1}
            required
            className={field}
          />
        </FieldBox>

        <CopPriceField
          label="Valor total (COP)"
          value={totalText}
          onChangeValue={setTotalText}
          required
        />

        {esFiadoOCredito && (
          <>
            <FieldBox label="Comprador / deudor" required>
              <input
                name="comprador"
                required
                placeholder="Ej. Luis Enrique / Luz Dibia"
                className={field}
              />
            </FieldBox>
            <CopPriceField
              label="Saldo pendiente / debe (COP)"
              value={saldoPendienteText}
              onChangeValue={setSaldoPendienteText}
            />
          </>
        )}

        <FieldBox label="Observaciones / abonos" className="sm:col-span-2">
          <input
            name="observaciones"
            placeholder="Ej. Pagó 1 cubeta, debe 1 / precio especial"
            className={field}
          />
        </FieldBox>

        <PhotoCaptureField
          label="Foto comprobante / soporte"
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
            {saving ? "Guardando..." : "Registrar venta"}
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
              <th className="px-3 py-2.5">Concepto</th>
              <th className="px-3 py-2.5">Método</th>
              <th className="px-3 py-2.5">Total</th>
              <th className="px-3 py-2.5">Observaciones</th>
            </tr>
          </thead>
          <tbody>
            {ventas.map((v) => (
              <tr key={v.id} className="border-t border-border">
                <td className="px-3 py-2">
                  {v.foto_url ? (
                    <img
                      src={v.foto_url}
                      alt={v.concepto}
                      className="h-9 w-9 rounded object-cover"
                    />
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5">{v.fecha}</td>
                <td className="px-3">{v.tipo_venta ?? "—"}</td>
                <td className="px-3 font-medium">{v.concepto}</td>
                <td className="px-3">{v.metodo_pago ?? "—"}</td>
                <td className="px-3 font-medium">{formatCop(v.total ?? 0)}</td>
                <td className="px-3">{v.observaciones ?? "—"}</td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-muted-foreground">
                  Sin ventas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}