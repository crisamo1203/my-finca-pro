import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useRole } from "@/lib/finca";
import { FieldBox } from "@/components/FieldBox";

export interface ClienteOption {
  user_id: string;
  label: string;
}

const field = "w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm";

export function useClientes() {
  return useQuery<ClienteOption[]>({
    queryKey: ["clientes-roles"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("user_id, role")
        .eq("role", "cliente");

      if (error) throw error;
      return (data ?? []).map((row, idx) => ({
        user_id: row.user_id,
        label: `Cliente ${idx + 1} (${row.user_id.slice(0, 8)}…)`,
      }));
    },
  });
}

interface ClienteAssignFieldProps {
  value: string;
  onChangeValue: (userId: string) => void;
  className?: string;
}

export function ClienteAssignField({
  value,
  onChangeValue,
  className,
}: ClienteAssignFieldProps) {
  const { data: me } = useRole();
  const { data: clientes = [], isLoading } = useClientes();

  if (me?.role !== "admin") return null;

  return (
    <FieldBox label="Asignar a cliente" className={className}>
      <select
        name="assigned_to"
        value={value}
        onChange={(e) => onChangeValue(e.target.value)}
        className={field}
      >
        <option value="">
          {isLoading ? "Cargando clientes..." : "Sin asignar / Solo admin"}
        </option>
        {clientes.map((c) => (
          <option key={c.user_id} value={c.user_id}>
            {c.label}
          </option>
        ))}
      </select>
    </FieldBox>
  );
}