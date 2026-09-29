import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MyFinca_Pro — Gestión ganadera y agrícola" },
      { name: "description", content: "Controla tu ganado, producción, sanidad y finanzas desde el campo." },
      { property: "og:title", content: "MyFinca_Pro — Gestión ganadera y agrícola" },
      { property: "og:description", content: "Controla tu ganado, producción, sanidad y finanzas desde el campo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background p-6 text-center">
      <h1 className="text-5xl font-extrabold tracking-tight text-primary">MyFinca_Pro</h1>
      <p className="max-w-md text-lg text-muted-foreground">Gestión profesional de tu finca: inventario de ganado, producción, sanidad, ventas y gastos.</p>
      <Link to="/login" search={{ next: "/dashboard" }} className="rounded-xl bg-primary px-8 py-3 text-lg font-semibold text-primary-foreground">Entrar</Link>
    </main>
  );
}
