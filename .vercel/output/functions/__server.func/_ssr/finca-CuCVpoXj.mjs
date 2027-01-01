import { __toESM } from "../_runtime.mjs";
import { supabase } from "./client-DzC6iaRr.mjs";
import { require_react } from "../_libs/react.mjs";
import { useQuery } from "../_libs/tanstack__react-query.mjs";
import { useQueryClient } from "../_libs/tanstack__react-query2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/finca-CuCVpoXj.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var QUEUE_KEY = "myfinca_sync_queue_v1";
var CACHE_PREFIX = "myfinca_cache_v1_";
var activeLocks = /* @__PURE__ */ new Set();
function readQueue() {
	try {
		const raw = localStorage.getItem(QUEUE_KEY);
		return raw ? JSON.parse(raw) : [];
	} catch {
		return [];
	}
}
function writeQueue(items) {
	try {
		localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
		return true;
	} catch {
		return false;
	}
}
function readCache(key, fallback) {
	try {
		const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
		return raw ? JSON.parse(raw) : fallback;
	} catch {
		return fallback;
	}
}
function writeCache(key, value) {
	try {
		localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(value));
		return true;
	} catch {
		if (Array.isArray(value)) try {
			const light = value.map((item) => {
				if (item && typeof item === "object" && "foto_url" in item) return {
					...item,
					foto_url: null
				};
				return item;
			});
			localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(light));
			return true;
		} catch {
			return false;
		}
		return false;
	}
}
async function runGuarded(lockId, fn) {
	if (activeLocks.has(lockId)) return null;
	activeLocks.add(lockId);
	try {
		return await fn();
	} finally {
		activeLocks.delete(lockId);
	}
}
function isLikelyNetworkError(err) {
	if (!err) return false;
	const msg = (err.message ?? "").toLowerCase();
	return !err.code || msg.includes("fetch") || msg.includes("network") || msg.includes("failed to fetch") || msg.includes("load failed") || msg.includes("timeout");
}
/**
* Inserta en Supabase si hay conexión y éxito; si no hay red o falla la red,
* guarda localmente y lo deja en cola para sincronizar luego.
*/
async function insertOfflineFirst(table, cacheKey, values) {
	const row = {
		id: crypto.randomUUID(),
		...values
	};
	if (typeof navigator === "undefined" || navigator.onLine) {
		const { data, error } = await supabase.from(table).insert(row).select().single();
		if (!error) {
			const savedRow = data ?? row;
			writeCache(cacheKey, [savedRow, ...readCache(cacheKey, []).filter((x) => x.id !== row.id)]);
			return {
				ok: true,
				offlineQueued: false,
				id: String(savedRow.id),
				data: savedRow
			};
		}
		if (!isLikelyNetworkError(error)) return {
			ok: false,
			offlineQueued: false,
			error: error.message
		};
	}
	const queue = readQueue();
	queue.push({
		id: crypto.randomUUID(),
		table,
		cacheKey,
		payload: row,
		createdAt: (/* @__PURE__ */ new Date()).toISOString(),
		attempts: 0
	});
	if (!writeQueue(queue)) return {
		ok: false,
		offlineQueued: false,
		error: "Almacenamiento local lleno. Reduce el tamaño de la foto o sincroniza pendientes."
	};
	const filtered = readCache(cacheKey, []).filter((x) => x.id !== row.id);
	writeCache(cacheKey, [{
		...row,
		_pendiente_sync: true
	}, ...filtered]);
	return {
		ok: true,
		offlineQueued: true,
		id: String(row.id),
		data: row
	};
}
function markRowSyncedInCache(cacheKey, rowId) {
	if (!cacheKey || !rowId) return;
	writeCache(cacheKey, readCache(cacheKey, []).map((item) => {
		if (item.id !== rowId) return item;
		const copy = { ...item };
		delete copy._pendiente_sync;
		return copy;
	}));
}
async function flushSyncQueue() {
	if (typeof navigator !== "undefined" && !navigator.onLine) return {
		synced: 0,
		remaining: readQueue().length
	};
	const queue = readQueue();
	if (queue.length === 0) return {
		synced: 0,
		remaining: 0
	};
	let synced = 0;
	const stillPending = [];
	for (const item of queue) {
		const { error } = await supabase.from(item.table).upsert(item.payload, { onConflict: "id" });
		if (!error) {
			synced += 1;
			markRowSyncedInCache(item.cacheKey, item.payload.id);
		} else stillPending.push({
			...item,
			attempts: (item.attempts ?? 0) + 1,
			lastError: error.message
		});
	}
	writeQueue(stillPending);
	return {
		synced,
		remaining: stillPending.length
	};
}
function useSyncStatus() {
	const qc = useQueryClient();
	const [online, setOnline] = (0, import_react.useState)(typeof navigator !== "undefined" ? navigator.onLine : true);
	const [pendingCount, setPendingCount] = (0, import_react.useState)(() => readQueue().length);
	const [syncing, setSyncing] = (0, import_react.useState)(false);
	const refreshPending = () => setPendingCount(readQueue().length);
	const syncNow = async () => {
		if (syncing) return;
		setSyncing(true);
		try {
			if ((await flushSyncQueue()).synced > 0) await qc.invalidateQueries();
		} finally {
			refreshPending();
			setSyncing(false);
		}
	};
	(0, import_react.useEffect)(() => {
		const onUp = () => {
			setOnline(true);
			syncNow();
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
	return {
		online,
		pendingCount,
		syncing,
		syncNow,
		refreshPending
	};
}
function useRole() {
	return useQuery({
		queryKey: ["my-role"],
		queryFn: async () => {
			const cached = readCache("my-role", {
				role: "cliente",
				email: ""
			});
			if (typeof navigator !== "undefined" && !navigator.onLine) return cached;
			const { data: u, error: authErr } = await supabase.auth.getUser();
			if (authErr || !u.user) return cached;
			const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", u.user.id);
			if (error) return cached;
			const res = {
				role: (data ?? []).some((r) => r.role === "admin") ? "admin" : "cliente",
				email: u.user.email ?? ""
			};
			writeCache("my-role", res);
			return res;
		}
	});
}
function useCachedTable(key, table, orderBy, ascending = true) {
	const qc = useQueryClient();
	const query = useQuery({
		queryKey: [key],
		initialData: () => readCache(key, []),
		queryFn: async () => {
			const fallback = readCache(key, []);
			if (typeof navigator !== "undefined" && !navigator.onLine) return fallback;
			const { data, error } = await supabase.from(table).select("*").order(orderBy, { ascending });
			if (error || !data) return fallback;
			const queue = readQueue().filter((q) => q.table === table);
			const merged = [...queue.map((q) => ({
				...q.payload,
				_pendiente_sync: true
			})), ...data.filter((d) => !queue.some((q) => q.payload.id === d.id))];
			writeCache(key, merged);
			return merged;
		}
	});
	(0, import_react.useEffect)(() => {
		const onSync = () => void qc.invalidateQueries({ queryKey: [key] });
		window.addEventListener("online", onSync);
		return () => window.removeEventListener("online", onSync);
	}, [qc, key]);
	return query;
}
var usePredios = () => useCachedTable("predios", "predios", "nombre", true);
var useLotes = () => useCachedTable("lotes", "lotes", "nombre", true);
var useAnimales = () => useCachedTable("animales", "animales", "created_at", false);
var useProduccionHuevos = () => useCachedTable("produccion_huevos", "produccion_huevos", "fecha", false);
var useProduccionLeche = () => useCachedTable("produccion_leche", "produccion_leche", "fecha", false);
var usePesajes = () => useCachedTable("pesajes", "pesajes", "fecha", false);
var useSanidad = () => useCachedTable("sanidad", "sanidad", "fecha_aplicacion", false);
var useVentas = () => useCachedTable("ventas", "ventas", "fecha", false);
var useGastos = () => useCachedTable("gastos", "gastos", "fecha", false);
function useTheme() {
	const [dark, setDark] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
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
	return {
		dark,
		toggle
	};
}
/**
* Formatea un número o texto a moneda COP legible (ej. 50000 -> "$ 50.000").
*/
function formatCop(amount) {
	const num = typeof amount === "number" ? amount : parseCopMiles(amount ?? 0);
	return `$ ${Math.round(num).toLocaleString("es-CO")}`;
}
/**
* Formatea un string o número a formato de miles colombiano (ej. "50000" -> "50.000")
* para mostrar mientras el usuario escribe en campos de precio/monto.
*/
function formatCopMiles(raw) {
	const digits = String(raw ?? "").replace(/\D/g, "");
	if (!digits) return "";
	return Number(digits).toLocaleString("es-CO");
}
/**
* Convierte un texto formateado con puntos de miles ("50.000") a número real (50000).
*/
function parseCopMiles(formatted) {
	const digits = String(formatted ?? "").replace(/\D/g, "");
	return digits ? Number(digits) : 0;
}
/**
* Comprime una imagen seleccionada o tomada con cámara a JPEG liviano
* para poder guardarla en caché local / enviarla sin exceder límites.
*/
function compressImageFile(file, maxWidth = 720, quality = .65) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onerror = () => reject(/* @__PURE__ */ new Error("No se pudo leer la imagen."));
		reader.onload = () => {
			const img = new Image();
			img.onerror = () => reject(/* @__PURE__ */ new Error("Formato de imagen inválido."));
			img.onload = () => {
				const scale = img.width > maxWidth ? maxWidth / img.width : 1;
				const canvas = document.createElement("canvas");
				canvas.width = Math.round(img.width * scale);
				canvas.height = Math.round(img.height * scale);
				const ctx = canvas.getContext("2d");
				if (!ctx) return reject(/* @__PURE__ */ new Error("No se pudo iniciar el lienzo de imagen."));
				ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
				resolve(canvas.toDataURL("image/jpeg", quality));
			};
			img.src = String(reader.result);
		};
		reader.readAsDataURL(file);
	});
}
//#endregion
export { compressImageFile, formatCop, formatCopMiles, insertOfflineFirst, parseCopMiles, runGuarded, useAnimales, useGastos, useLotes, usePesajes, usePredios, useProduccionHuevos, useProduccionLeche, useRole, useSanidad, useSyncStatus, useTheme, useVentas };
