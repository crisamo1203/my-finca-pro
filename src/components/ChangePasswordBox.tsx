import { useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { FieldBox } from "@/components/FieldBox";

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

export function ChangePasswordBox() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setErr(null);

    if (password.length < 6) {
      return setErr("La nueva contraseña debe tener al menos 6 caracteres.");
    }
    if (password !== confirm) {
      return setErr("Las contraseñas no coinciden.");
    }

    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        setErr(error.message);
        return;
      }
      setPassword("");
      setConfirm("");
      setMsg("Contraseña actualizada correctamente.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="finca-surface space-y-3 rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-primary" />
        <h2 className="text-base font-semibold">Cambiar mi contraseña</h2>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">
          <CheckCircle2 className="h-4 w-4" /> {msg}
        </div>
      )}
      {err && <p className="text-sm text-destructive">{err}</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        <FieldBox label="Nueva contraseña" required>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className={field}
          />
        </FieldBox>
        <FieldBox label="Confirmar contraseña" required>
          <input
            type="password"
            required
            minLength={6}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repite la contraseña"
            className={field}
          />
        </FieldBox>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
      >
        {saving ? "Actualizando..." : "Actualizar contraseña"}
      </button>
    </form>
  );
}