import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  ssr: false,
  head: () => ({ meta: [{ title: "Nueva contraseña — MyFinca_Pro" }] }),
  component: Reset,
});

function Reset() {
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) return setMsg(error.message);
    window.location.href = "/dashboard";
  }
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <form onSubmit={submit} className="w-full max-w-sm space-y-3 rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-semibold">Crea tu contraseña</h1>
        <input className="w-full rounded-md border border-input bg-background px-3 py-2" type="password" placeholder="Nueva contraseña" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
        <button className="w-full rounded-md bg-primary px-3 py-2 text-primary-foreground">Guardar</button>
        {msg && <p role="alert" className="text-sm text-destructive">{msg}</p>}
      </form>
    </main>
  );
}
