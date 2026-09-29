import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

function safeNext(v: unknown): string {
  return typeof v === "string" && v.startsWith("/") && !v.startsWith("//") ? v : "/";
}

export const Route = createFileRoute("/login")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({ next: safeNext(s["next"]) }),
  head: () => ({
    meta: [
      { title: "Iniciar sesión — Launchpad Ready" },
      { name: "description", content: "Entra a tu cuenta de Launchpad Ready." },
      { property: "og:title", content: "Iniciar sesión — Launchpad Ready" },
      { property: "og:description", content: "Entra a tu cuenta de Launchpad Ready." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

function Login() {
  const { next } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    if (mode === "in") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      setBusy(false);
      if (error) return setMsg(error.message);
      window.location.href = next;
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.origin + next },
      });
      setBusy(false);
      setMsg(error ? error.message : "Revisa tu correo para confirmar la cuenta.");
    }
  }

  async function google() {
    sessionStorage.setItem("auth_next", next);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/login?next=" + encodeURIComponent(next),
    });
    if (result.error) return setMsg(String(result.error.message ?? result.error));
    if (result.redirected) return;
    window.location.href = next;
  }

  // Already signed in (e.g. after Google redirect): continue.
  supabase.auth.getSession().then(({ data }) => {
    if (data.session) navigate({ href: next, replace: true });
  });

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-6">
      <div className="w-full max-w-sm space-y-4 rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-semibold text-foreground">
          {mode === "in" ? "Iniciar sesión" : "Crear cuenta"}
        </h1>
        <form onSubmit={submit} className="space-y-3">
          <input className="w-full rounded-md border border-input bg-background px-3 py-2" type="email" placeholder="Correo" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="w-full rounded-md border border-input bg-background px-3 py-2" type="password" placeholder="Contraseña" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
          <button disabled={busy} className="w-full rounded-md bg-primary px-3 py-2 text-primary-foreground">
            {mode === "in" ? "Entrar" : "Registrarme"}
          </button>
        </form>
        <button onClick={google} className="w-full rounded-md border border-border px-3 py-2 text-foreground">
          Continuar con Google
        </button>
        {msg && <p role="alert" className="text-sm text-muted-foreground">{msg}</p>}
        <button onClick={() => setMode(mode === "in" ? "up" : "in")} className="text-sm text-muted-foreground underline">
          {mode === "in" ? "¿No tienes cuenta? Regístrate" : "¿Ya tienes cuenta? Inicia sesión"}
        </button>
      </div>
    </main>
  );
}
