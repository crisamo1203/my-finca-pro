import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { CheckCircle2, ShieldAlert, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { crearUsuario, editarUsuario, listUsuarios } from "@/lib/usuarios.functions";
import { FieldBox } from "@/components/FieldBox";

export const Route = createFileRoute("/_authenticated/usuarios")({
  head: () => ({
    meta: [{ title: "Usuarios — MyFinca_Pro" }],
  }),
  component: UsuariosPage,
});

type RoleOption = "admin" | "cliente";

interface UsuarioRow {
  id: string;
  email: string;
  role: string;
  activo: boolean;
  ultimo: string | null;
}

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

async function getAuthHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error("Sesión no encontrada. Vuelve a iniciar sesión.");
  }
  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}

function UsuariosPage() {
  const qc = useQueryClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RoleOption>("cliente");
  const [newPasswords, setNewPasswords] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const usuariosQuery = useQuery<UsuarioRow[]>({
    queryKey: ["admin-usuarios"],
    queryFn: async () => {
      const headers = await getAuthHeaders();
      const res = await listUsuarios({ headers });
      return res as UsuarioRow[];
    },
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const headers = await getAuthHeaders();
      const res = await crearUsuario({
        headers,
        data: {
          email: email.trim(),
          password,
          role,
        },
      });
      if (res?.error) throw new Error(res.error);
    },
    onSuccess: async () => {
      setErr(null);
      setMsg("Usuario creado correctamente.");
      setEmail("");
      setPassword("");
      setRole("cliente");
      await qc.invalidateQueries({ queryKey: ["admin-usuarios"] });
    },
    onError: (e: unknown) => {
      setMsg(null);
      setErr(e instanceof Error ? e.message : "No se pudo crear el usuario.");
    },
  });

  const editMutation = useMutation({
    mutationFn: async (payload: {
      id: string;
      role?: RoleOption;
      password?: string;
      activo?: boolean;
    }) => {
      const headers = await getAuthHeaders();
      const res = await editarUsuario({
        headers,
        data: payload,
      });
      if (res?.error) throw new Error(res.error);
    },
    onSuccess: async (_, vars) => {
      setErr(null);
      setMsg("Usuario actualizado correctamente.");
      if (vars.password) {
        setNewPasswords((prev) => ({ ...prev, [vars.id]: "" }));
      }
      await qc.invalidateQueries({ queryKey: ["admin-usuarios"] });
    },
    onError: (e: unknown) => {
      setMsg(null);
      setErr(e instanceof Error ? e.message : "No se pudo actualizar el usuario.");
    },
  });

  function handleCreate(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    createMutation.mutate();
  }

  const queryError =
    usuariosQuery.error instanceof Error
      ? usuariosQuery.error.message
      : usuariosQuery.isError
        ? "Error al cargar usuarios."
        : null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Usuarios y permisos</h1>
        <p className="text-sm text-muted-foreground">
          Crea cuentas, asigna roles de administrador o cliente y gestiona el acceso.
        </p>
      </div>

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

      {(err || queryError) && (
        <div className="flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          <ShieldAlert className="h-4 w-4 shrink-0" />
          <span>{err ?? queryError}</span>
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="finca-surface grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-4">
          <UserPlus className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold">Nuevo usuario</h2>
        </div>

        <FieldBox label="Correo electrónico" required>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="correo@ejemplo.com"
            className={field}
          />
        </FieldBox>

        <FieldBox label="Contraseña inicial" required>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 8 caracteres"
            className={field}
          />
        </FieldBox>

        <FieldBox label="Rol" required>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as RoleOption)}
            className={field}
          >
            <option value="cliente">Cliente</option>
            <option value="admin">Administrador</option>
          </select>
        </FieldBox>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground disabled:opacity-50"
          >
            {createMutation.isPending ? "Creando..." : "Crear usuario"}
          </button>
        </div>
      </form>

      <div className="finca-surface overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>
              <th className="px-3 py-2.5">Correo</th>
              <th className="px-3 py-2.5">Rol</th>
              <th className="px-3 py-2.5">Estado</th>
              <th className="px-3 py-2.5">Último acceso</th>
              <th className="px-3 py-2.5">Nueva clave</th>
              <th className="px-3 py-2.5">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuariosQuery.isLoading && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted-foreground">
                  Cargando usuarios...
                </td>
              </tr>
            )}

            {!usuariosQuery.isLoading &&
              (usuariosQuery.data ?? []).map((u) => {
                const currentRole: RoleOption = u.role === "admin" ? "admin" : "cliente";
                const draftPass = newPasswords[u.id] ?? "";

                return (
                  <tr key={u.id} className="border-t border-border">
                    <td className="px-3 py-2.5 font-medium">{u.email}</td>
                    <td className="px-3 py-2">
                      <select
                        value={currentRole}
                        disabled={editMutation.isPending}
                        onChange={(e) =>
                          editMutation.mutate({
                            id: u.id,
                            role: e.target.value as RoleOption,
                          })
                        }
                        className="rounded-md border border-input bg-background px-2 py-1 text-xs"
                      >
                        <option value="cliente">cliente</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="px-3 py-2">
                      <span
                        className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                          u.activo
                            ? "bg-primary/15 text-primary"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {u.activo ? "Activo" : "Suspendido"}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-muted-foreground">
                      {u.ultimo ? new Date(u.ultimo).toLocaleString("es-CO") : "Nunca"}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="password"
                          minLength={8}
                          value={draftPass}
                          onChange={(e) =>
                            setNewPasswords((prev) => ({ ...prev, [u.id]: e.target.value }))
                          }
                          placeholder="8+ chars"
                          className="w-28 rounded-md border border-input bg-background px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          disabled={draftPass.length < 8 || editMutation.isPending}
                          onClick={() =>
                            editMutation.mutate({
                              id: u.id,
                              password: draftPass,
                            })
                          }
                          className="rounded-md border border-input px-2 py-1 text-xs hover:bg-muted disabled:opacity-40"
                        >
                          Clave
                        </button>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        disabled={editMutation.isPending}
                        onClick={() =>
                          editMutation.mutate({
                            id: u.id,
                            activo: !u.activo,
                          })
                        }
                        className="rounded-md border border-input px-2.5 py-1 text-xs hover:bg-muted disabled:opacity-50"
                      >
                        {u.activo ? "Suspender" : "Activar"}
                      </button>
                    </td>
                  </tr>
                );
              })}

            {!usuariosQuery.isLoading && (usuariosQuery.data ?? []).length === 0 && !queryError && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-muted-foreground">
                  No hay usuarios para mostrar.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}