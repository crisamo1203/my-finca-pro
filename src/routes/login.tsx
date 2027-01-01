import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

function safeNext(v: unknown): string {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ next: safeNext(s["next"]) }),
  head: () => ({
    meta: [
      { title: "Iniciar sesión — MyFinca_Pro" },
      { name: "description", content: "Entra a tu cuenta de MyFinca_Pro." },
      { property: "og:title", content: "Iniciar sesión — MyFinca_Pro" },
      { property: "og:description", content: "Entra a tu cuenta de MyFinca_Pro." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const { next } = Route.useSearch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) {
        navigate({ href: next, replace: true });
      }
    });
    return () => {
      active = false;
    };
  }, [navigate, next]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg("Correo o contraseña incorrectos, o cuenta desactivada.");
    window.location.href = next;
  }

  async function forgot() {
    if (!email) return setMsg("Escribe tu correo primero.");
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + "/reset-password",
    });
    setMsg("Si la cuenta existe, te enviamos un enlace para cambiar la contraseña.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-semibold text-foreground">Iniciar sesión</h1>
        <form onSubmit={submit} className="space-y-3">
          <input
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            type="email"
            placeholder="Correo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full rounded-md border border-input bg-background px-3 py-2"
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <button
            disabled={busy}
            className="w-full rounded-md bg-primary px-3 py-2 text-primary-foreground"
          >
            Entrar
          </button>
        </form>
        {msg && (
          <p role="alert" className="text-sm text-muted-foreground">
            {msg}
          </p>
        )}
        <button onClick={forgot} className="text-sm text-muted-foreground underline">
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </main>
  );
}