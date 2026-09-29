import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Scale, Baby, Skull, Syringe } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAnimales, usePredios, useRole } from "@/lib/finca";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Gerencia — MyFinca_Pro" }, { name: "description", content: "Métricas de tu finca." }] }),
  component: Dashboard,
});

function Dashboard() {
  const { data: me } = useRole();
  const { data: animales = [] } = useAnimales();
  const { data: predios = [] } = usePredios();
  const today = new Date().toISOString().slice(0, 10);
  const { data: huevos = 0 } = useQuery({
    queryKey: ["huevos", today],
    queryFn: async () => {
      const { data } = await supabase.from("produccion_huevos").select("cantidad").eq("fecha", today);
      return (data ?? []).reduce((s, r) => s + r.cantidad, 0);
    },
  });

  const activos = animales.filter((a) => a.estado === "activo");
  const cards = [
    { label: "Total animales", value: activos.length },
    { label: "Bovinos", value: activos.filter((a) => a.especie === "bovino").length },
    { label: "Avícolas", value: activos.filter((a) => a.especie === "avicola").length },
    { label: "Huevos hoy", value: huevos },
  ];

  const group = (key: (a: (typeof activos)[number]) => string) => {
    const m = new Map<string, number>();
    activos.forEach((a) => m.set(key(a), (m.get(key(a)) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const porPredio = group((a) => predios.find((p) => p.id === a.predio_id)?.nombre ?? "Sin predio");
  const porProp = group((a) => a.propietario || "Sin propietario");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">{me?.role === "admin" ? "Panel de gerencia" : "Registro rápido"}</h1>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl border border-border bg-card p-4 shadow-sm">
            <p className="text-sm text-muted-foreground">{c.label}</p>
            <p className="mt-1 text-3xl font-bold text-primary">{c.value}</p>
          </div>
        ))}
      </div>

      {me?.role !== "admin" && (
        <div className="grid grid-cols-2 gap-3">
          {[{ l: "Pesaje", i: Scale }, { l: "Nacimiento", i: Baby }, { l: "Muerte", i: Skull }, { l: "Tratamiento", i: Syringe }].map((b) => (
            <Link key={b.l} to="/inventario" className="flex flex-col items-center gap-2 rounded-xl bg-primary p-6 text-lg font-semibold text-primary-foreground">
              <b.i className="h-8 w-8" /> {b.l}
            </Link>
          ))}
        </div>
      )}

      {me?.role === "admin" && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Bars title="Animales por predio" rows={porPredio} />
          <Bars title="Animales por propietario" rows={porProp} />
        </div>
      )}
    </div>
  );
}

function Bars({ title, rows }: { title: string; rows: [string, number][] }) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay datos.</p>}
      <div className="space-y-3">
        {rows.map(([k, v]) => (
          <div key={k}>
            <div className="mb-1 flex justify-between text-sm"><span>{k}</span><span className="font-medium">{v}</span></div>
            <div className="h-2.5 rounded-full bg-muted"><div className="h-2.5 rounded-full bg-chart-1" style={{ width: `${(v / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}
