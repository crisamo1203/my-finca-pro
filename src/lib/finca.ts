import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const QUEUE_KEY = "myfinca_sync_queue_v1";
const CACHE_PREFIX = "myfinca_cache_v1_";
const activeLocks = new Set<string>();

export interface SyncItem {
  id: string;
  table: string;
  cacheKey: string;
  payload: Record<string, unknown>;
  createdAt: string;
  attempts?: number;
  lastError?: string;
}

export function readQueue(): SyncItem[] {
  try {
    const raw = localStorage.getItem(QUEUE_KEY);
    return raw ? (JSON.parse(raw) as SyncItem[]) : [];
  } catch {
    return [];
  }
}

function writeQueue(items: SyncItem[]): boolean {
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function readCache<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeCache<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(value));
    return true;
  } catch {
    if (Array.isArray(value)) {
      try {
        const light = value.map((item) => {
          if (item && typeof item === "object" && "foto_url" in item) {
            return { ...(item as Record<string, unknown>), foto_url: null };
          }
          return item;
        });
        localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(light));
        return true;
      } catch {
        return false;
      }
    }
    return false;
  }
}

export async function runGuarded<T>(lockId: string, fn: () => Promise<T>): Promise<T | null> {
  if (activeLocks.has(lockId)) return null;
  activeLocks.add(lockId);
  try {
    return await fn();
  } finally {
    activeLocks.delete(lockId);
  }
}

function isLikelyNetworkError(err: { code?: string; message?: string } | null): boolean {
  if (!err) return false;
  const msg = (err.message ?? "").toLowerCase();
  return (
    !err.code ||
    msg.includes("fetch") ||
    msg.includes("network") ||
    msg.includes("failed to fetch") ||
    msg.includes("load failed") ||
    msg.includes("timeout")
  );
}

/**
 * Inserta en Supabase si hay conexión y éxito; si no hay red o falla la red,
 * guarda localmente y lo deja en cola para sincronizar luego.
 */
export async function insertOfflineFirst<T extends Record<string, unknown>>(
  table: string,
  cacheKey: string,
  values: T,
): Promise<{
  ok: boolean;
  offlineQueued: boolean;
  id?: string;
  data?: Record<string, unknown>;
  error?: string;
}> {
  const row: Record<string, unknown> = {
    id: crypto.randomUUID(),
    ...values,
  };

  if (typeof navigator === "undefined" || navigator.onLine) {
    const { data, error } = await supabase.from(table).insert(row).select().single();
    if (!error) {
      const savedRow = (data ?? row) as Record<string, unknown>;
      const current = readCache<Record<string, unknown>[]>(cacheKey, []);
      const filtered = current.filter((x) => x.id !== row.id);
      writeCache(cacheKey, [savedRow, ...filtered]);
      return { ok: true, offlineQueued: false, id: String(savedRow.id), data: savedRow };
    }
    if (!isLikelyNetworkError(error)) {
      return { ok: false, offlineQueued: false, error: error.message };
    }
  }

  const queue = readQueue();
  queue.push({
    id: crypto.randomUUID(),
    table,
    cacheKey,
    payload: row,
    createdAt: new Date().toISOString(),
    attempts: 0,
  });

  const queueSaved = writeQueue(queue);
  if (!queueSaved) {
    return {
      ok: false,
      offlineQueued: false,
      error: "Almacenamiento local lleno. Reduce el tamaño de la foto o sincroniza pendientes.",
    };
  }

  const current = readCache<Record<string, unknown>[]>(cacheKey, []);
  const filtered = current.filter((x) => x.id !== row.id);
  writeCache(cacheKey, [{ ...row, _pendiente_sync: true }, ...filtered]);

  return { ok: true, offlineQueued: true, id: String(row.id), data: row };
}

function markRowSyncedInCache(cacheKey: string, rowId: unknown) {
  if (!cacheKey || !rowId) return;
  const current = readCache<Record<string, unknown>[]>(cacheKey, []);
  const updated = current.map((item) => {
    if (item.id !== rowId) return item;
    const copy = { ...item };
    delete copy._pendiente_sync;
    return copy;
  });
  writeCache(cacheKey, updated);
}

export async function flushSyncQueue(): Promise<{ synced: number; remaining: number }> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return { synced: 0, remaining: readQueue().length };
  }
  const queue = readQueue();
  if (queue.length === 0) return { synced: 0, remaining: 0 };

  let synced = 0;
  const stillPending: SyncItem[] = [];

  for (const item of queue) {
    const { error } = await supabase
      .from(item.table)
      .upsert(item.payload, { onConflict: "id" });

    if (!error) {
      synced += 1;
      markRowSyncedInCache(item.cacheKey, item.payload.id);
    } else {
      stillPending.push({
        ...item,
        attempts: (item.attempts ?? 0) + 1,
        lastError: error.message,
      });
    }
  }

  writeQueue(stillPending);
  return { synced, remaining: stillPending.length };
}

export function useSyncStatus() {
  const qc = useQueryClient();
  const [online, setOnline] = useState<boolean>(
    typeof navigator !== "undefined" ? navigator.onLine : true,
  );
  const [pendingCount, setPendingCount] = useState<number>(() => readQueue().length);
  const [syncing, setSyncing] = useState(false);

  const refreshPending = () => setPendingCount(readQueue().length);

  const syncNow = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await flushSyncQueue();
      if (res.synced > 0) {
        await qc.invalidateQueries();
      }
    } finally {
      refreshPending();
      setSyncing(false);
    }
  };

  useEffect(() => {
    const onUp = () => {
      setOnline(true);
      void syncNow();
    };
    const onDown = () => {
      setOnline(false);
      refreshPending();
    };
    window.addEventListener("online", onUp);
    window.addEventListener("offline", onDown);
    const timer = window.setInterval(refreshPending, 2500);
    return () => {
      window.removeEventListener("online", onUp);
      window.removeEventListener("offline", onDown);
      window.clearInterval(timer);
    };
  }, []);

  return { online, pendingCount, syncing, syncNow, refreshPending };
}

export function useRole() {
  return useQuery({
    queryKey: ["my-role"],
    queryFn: async () => {
      const cached = readCache("my-role", { role: "cliente" as const, email: "" });
      if (typeof navigator !== "undefined" && !navigator.onLine) return cached;
      const { data: u, error: authErr } = await supabase.auth.getUser();
      if (authErr || !u.user) return cached;
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", u.user.id);
      if (error) return cached;
      const isAdmin = (data ?? []).some((r) => r.role === "admin");
      const res = {
        role: isAdmin ? ("admin" as const) : ("cliente" as const),
        email: u.user.email ?? "",
      };
      writeCache("my-role", res);
      return res;
    },
  });
}

function useCachedTable<T>(key: string, table: string, orderBy: string, ascending = true) {
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: [key],
    initialData: () => readCache<T[]>(key, []),
    queryFn: async () => {
      const fallback = readCache<T[]>(key, []);
      if (typeof navigator !== "undefined" && !navigator.onLine) return fallback;

      const { data, error } = await supabase
        .from(table)
        .select("*")
        .order(orderBy, { ascending });

      if (error || !data) return fallback;

      const queue = readQueue().filter((q) => q.table === table);
      const merged = [
        ...queue.map((q) => ({ ...q.payload, _pendiente_sync: true }) as unknown as T),
        ...(data as T[]).filter(
          (d) => !queue.some((q) => q.payload.id === (d as Record<string, unknown>).id),
        ),
      ];
      writeCache(key, merged);
      return merged;
    },
  });

  useEffect(() => {
    const onSync = () => void qc.invalidateQueries({ queryKey: [key] });
    window.addEventListener("online", onSync);
    return () => window.removeEventListener("online", onSync);
  }, [qc, key]);

  return query;
}

export const usePredios = () =>
  useCachedTable<Record<string, any>>("predios", "predios", "nombre", true);
export const useLotes = () =>
  useCachedTable<Record<string, any>>("lotes", "lotes", "nombre", true);
export const useAnimales = () =>
  useCachedTable<Record<string, any>>("animales", "animales", "created_at", false);
export const useProduccionHuevos = () =>
  useCachedTable<Record<string, any>>("produccion_huevos", "produccion_huevos", "fecha", false);
export const useProduccionLeche = () =>
  useCachedTable<Record<string, any>>("produccion_leche", "produccion_leche", "fecha", false);
export const usePesajes = () =>
  useCachedTable<Record<string, any>>("pesajes", "pesajes", "fecha", false);
export const useSanidad = () =>
  useCachedTable<Record<string, any>>("sanidad", "sanidad", "fecha_aplicacion", false);
export const useVentas = () =>
  useCachedTable<Record<string, any>>("ventas", "ventas", "fecha", false);
export const useGastos = () =>
  useCachedTable<Record<string, any>>("gastos", "gastos", "fecha", false);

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

/**
 * Formatea un número o texto a moneda COP legible (ej. 50000 -> "$ 50.000").
 */
export function formatCop(amount: number | string | null | undefined): string {
  const num = typeof amount === "number" ? amount : parseCopMiles(amount ?? 0);
  return `$ ${Math.round(num).toLocaleString("es-CO")}`;
}

/**
 * Formatea un string o número a formato de miles colombiano (ej. "50000" -> "50.000")
 * para mostrar mientras el usuario escribe en campos de precio/monto.
 */
export function formatCopMiles(raw: string | number): string {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("es-CO");
}

/**
 * Convierte un texto formateado con puntos de miles ("50.000") a número real (50000).
 */
export function parseCopMiles(formatted: string | number): number {
  const digits = String(formatted ?? "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/**
 * Comprime una imagen seleccionada o tomada con cámara a JPEG liviano
 * para poder guardarla en caché local / enviarla sin exceder límites.
 */
export function compressImageFile(file: File, maxWidth = 720, quality = 0.65): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Formato de imagen inválido."));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("No se pudo iniciar el lienzo de imagen."));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}