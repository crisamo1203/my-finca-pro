import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useRole() {
  return useQuery({
    queryKey: ["my-role"],
    queryFn: async () => {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) return { role: "operario" as const, email: "" };
      const { data } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
      const isAdmin = (data ?? []).some((r) => r.role === "admin");
      return { role: isAdmin ? ("admin" as const) : ("operario" as const), email: u.user.email ?? "" };
    },
  });
}

export function usePredios() {
  return useQuery({
    queryKey: ["predios"],
    queryFn: async () => (await supabase.from("predios").select("*").order("nombre")).data ?? [],
  });
}

export function useLotes() {
  return useQuery({
    queryKey: ["lotes"],
    queryFn: async () => (await supabase.from("lotes").select("*").order("nombre")).data ?? [],
  });
}

export function useAnimales() {
  return useQuery({
    queryKey: ["animales"],
    queryFn: async () =>
      (await supabase.from("animales").select("*").order("created_at", { ascending: false })).data ?? [],
  });
}

export function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const d = localStorage.getItem("theme") === "dark";
    setDark(d);
    document.documentElement.classList.toggle("dark", d);
  }, []);
  const toggle = () => {
    const d = !dark;
    setDark(d);
    localStorage.setItem("theme", d ? "dark" : "light");
    document.documentElement.classList.toggle("dark", d);
  };
  return { dark, toggle };
}
