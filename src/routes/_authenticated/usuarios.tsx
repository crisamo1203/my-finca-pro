import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { crearUsuario, editarUsuario, listUsuarios } from "@/lib/usuarios.functions";
import { useRole } from "@/lib/finca";

export const Route = createFileRoute("/_authenticated/usuarios")({
  head: () => ({ meta: [{ title: "Usuarios — MyFinca_Pro" }, { name: "description", content: "Gestión de cuentas." }] }),
  component: Usuarios,
});

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5";

function Usuarios() {
  const { data: me } = useRole();
  const qc = useQueryClient();
  const list = useServerFn(listUsuarios);
  const crear = useServerFn(crearUsuario);
  const editar = useServerFn(editarUsuario);
  const isAdmin = me?.role === "admin";
  const { data: users = [], error } = useQuery({ queryKey: ["usuarios"], queryFn: () => list(), enabled: isAdmin });
  const dlg = useRef<HTMLDialogElement>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const done = (r: { error: string | null }) => { setMsg(r.error); qc.invalidateQueries({ queryKey: ["usuarios"] }); return r; };
  const mCrear = useMutation({ mutationFn: crear, onSuccess: (r) => { if (!done(r).error) dlg.current?.close(); } });
  const mEditar = useMutation({ mutationFn: editar, onSuccess: done });

  if (!isAdmin) return <p className="text-muted-foreground">Solo el administrador puede ver esta sección.</p>;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Usuarios</h1>
        <button onClick={() => { setMsg(null); dlg.current?.showModal(); }} className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground"><Plus className="h-4 w-4" /> Nuevo usuario</button>
      </div>
      {(msg || error) && <p role="alert" className="text-sm text-destructive">{msg ?? "No se pudo cargar la lista."}</p>}
      <div className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-muted-foreground">
            <tr>{["Correo", "Rol", "Estado", "Acciones"].map((h) => <th key={h} className="px-3 py-2.5 font-medium">{h}</th>)}</tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-border">
                <td className="px-3 py-2.5 font-medium">{u.email}</td>
                <td className="px-3">
                  <select className="rounded-md border border-input bg-background px-2 py-1" value={u.role === "admin" ? "admin" : "cliente"}
                    onChange={(e) => mEditar.mutate({ data: { id: u.id, role: e.target.value as "admin" | "cliente" } })}>
                    <option value="admin">Administrador</option><option value="cliente">Cliente</option>
                  </select>
                </td>
                <td className="px-3">{u.activo ? "Activo" : "Desactivado"}</td>
                <td className="flex gap-2 px-3 py-2">
                  <button className="rounded-md border border-border px-2 py-1" onClick={() => mEditar.mutate({ data: { id: u.id, activo: !u.activo } })}>{u.activo ? "Desactivar" : "Activar"}</button>
                  <button className="rounded-md border border-border px-2 py-1" onClick={() => {
                    const p = window.prompt("Nueva contraseña (mínimo 8 caracteres)");
                    if (p) mEditar.mutate({ data: { id: u.id, password: p } });
                  }}>Cambiar contraseña</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dialog ref={dlg} className="m-auto w-[min(95vw,26rem)] rounded-xl border border-border bg-card p-0 text-card-foreground backdrop:bg-black/50">
        <form className="space-y-3 p-5" onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          mCrear.mutate({ data: { email: String(f.get("email")), password: String(f.get("password")), role: f.get("role") as "admin" | "cliente" } });
        }}>
          <h2 className="text-lg font-semibold">Nuevo usuario</h2>
          <input name="email" type="email" required placeholder="Correo *" className={field} />
          <input name="password" type="text" required minLength={8} placeholder="Contraseña inicial (mín. 8) *" className={field} />
          <select name="role" className={field}><option value="cliente">Cliente (Productor/Encargado)</option><option value="admin">Administrador</option></select>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => dlg.current?.close()} className="rounded-lg border border-border px-4 py-2">Cancelar</button>
            <button disabled={mCrear.isPending} className="rounded-lg bg-primary px-4 py-2 text-primary-foreground">Crear</button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
