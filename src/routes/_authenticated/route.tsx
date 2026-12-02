import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { LayoutDashboard, Beef, ShoppingCart, Milk, TrendingUp, Syringe, Wallet, Users, Moon, Sun, LogOut, Menu, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useRole, useTheme } from "@/lib/finca";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/login", search: { next: "/dashboard" } });
    return { user: data.user };
  },
  component: Shell,
});

const nav = [
  { to: "/dashboard", label: "Gerencia", icon: LayoutDashboard, ready: true },
  { to: "/inventario", label: "Inventario", icon: Beef, ready: true },
  { to: "/usuarios", label: "Usuarios", icon: Users, ready: true, admin: true },
  { label: "Ventas", icon: ShoppingCart, admin: true },
  { label: "Producción", icon: Milk },
  { label: "Ceba (GMD)", icon: TrendingUp },
  { label: "Sanidad", icon: Syringe },
  { label: "Gastos", icon: Wallet, admin: true },
] as const;

function Shell() {
  const { data: me } = useRole();
  const { dark, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/login", search: { next: "/dashboard" }, replace: true });
  }

  const items = nav.filter((n) => !("admin" in n && n.admin) || me?.role === "admin");

  return (
    <div className="min-h-screen bg-background text-foreground md:flex">
      <header className="flex items-center justify-between border-b border-sidebar-border bg-sidebar p-3 md:hidden">
        <span className="text-lg font-bold text-primary">MyFinca_Pro</span>
        <button aria-label="Menú" onClick={() => setOpen(!open)} className="rounded-md p-2 hover:bg-sidebar-accent">
          {open ? <X /> : <Menu />}
        </button>
      </header>
      <aside className={`${open ? "block" : "hidden"} border-r border-sidebar-border bg-sidebar text-sidebar-foreground md:flex md:w-64 md:flex-col`}>
        <div className="hidden p-5 text-xl font-bold text-primary md:block">MyFinca_Pro</div>
        <nav className="flex-1 space-y-1 p-3">
          {items.map((n) =>
            "to" in n ? (
              <Link key={n.label} to={n.to} onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium hover:bg-sidebar-accent"
                activeProps={{ className: "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary" }}>
                <n.icon className="h-5 w-5" /> {n.label}
              </Link>
            ) : (
              <div key={n.label} className="flex items-center gap-3 rounded-lg px-3 py-3 text-base text-muted-foreground">
                <n.icon className="h-5 w-5" /> {n.label}
                <span className="ml-auto rounded bg-muted px-1.5 text-xs">pronto</span>
              </div>
            ),
          )}
        </nav>
        <div className="space-y-2 border-t border-sidebar-border p-3">
          <p className="truncate px-2 text-xs text-muted-foreground">{me?.email} · {me?.role === "admin" ? "Administrador" : "Cliente"}</p>
          <button onClick={toggle} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-sidebar-accent">
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />} {dark ? "Modo claro" : "Modo oscuro"}
          </button>
          <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 hover:bg-sidebar-accent">
            <LogOut className="h-5 w-5" /> Cerrar sesión
          </button>
        </div>
      </aside>
      <main className="flex-1 p-4 md:p-8"><Outlet /></main>
    </div>
  );
}
