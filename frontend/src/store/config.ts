import { storage } from "@/src/utils/storage";
import {
  DEFAULT_POST_NAMES,
  DEFAULT_ZONES,
  ZONE_ORDER,
  type Post,
  type ZoneStyle,
} from "@/src/data/schedule";

const K_CONFIG = "custom_config";

// Sube esta versión cuando cambie un nombre/color por defecto que deba
// propagarse a móviles que ya tenían configuración guardada.
const CONFIG_VERSION = 4;

// Migra una config guardada antigua a los valores por defecto actuales,
// respetando los cambios propios del usuario.
function migrateZones(
  zones: Record<string, ZoneStyle>,
): Record<string, ZoneStyle> {
  const z = { ...zones };
  const bg = (k: string) => (z[k]?.bg ?? "").toLowerCase();
  const label = (k: string) => (z[k]?.label ?? "").toLowerCase();

  // AZUL -> CULATON (nombres viejos "AZUL" o "Culatón")
  if (z.AZUL && ["azul", "culatón", "culaton"].includes(label("AZUL"))) {
    z.AZUL = { ...z.AZUL, label: "CULATON" };
  }
  // NARANJA -> RONDA EXTERIOR
  if (z.NARANJA && label("NARANJA") === "naranja") {
    z.NARANJA = { ...z.NARANJA, label: "RONDA EXTERIOR" };
  }
  // COMIDA -> rosa (si tenía el negro por defecto)
  if (z.COMIDA && ["#141414", "#000000"].includes(bg("COMIDA"))) {
    z.COMIDA = { ...z.COMIDA, bg: "#EC407A", fg: "#FFFFFF" };
  }
  // CENA -> rosa (si tenía negro o verde por defecto)
  if (z.CENA && ["#141414", "#27ae60", "#000000"].includes(bg("CENA"))) {
    z.CENA = { ...z.CENA, bg: "#EC407A", fg: "#FFFFFF" };
  }
  // GARITA -> verde (si tenía el rojo por defecto)
  if (z.GARITA && ["#ef5c4e"].includes(bg("GARITA"))) {
    z.GARITA = { ...z.GARITA, bg: "#27AE60", fg: "#FFFFFF" };
  }
  // ONDA INTERIOR -> "RONDA INTERIOR" amarilla
  if (z.ONDA) {
    const upd = { ...z.ONDA };
    if (label("ONDA") === "onda interior") upd.label = "RONDA INTERIOR";
    if (["#16a085"].includes(bg("ONDA"))) {
      upd.bg = "#F1C40F";
      upd.fg = "#1A1A1A";
    }
    z.ONDA = upd;
  }
  return z;
}

export type AppConfig = {
  version?: number;
  postNames: Record<Post, string>;
  zones: Record<string, ZoneStyle>;
};

// Paleta de colores disponible para personalizar zonas (sin dependencias).
export const COLOR_PALETTE = [
  "#EF5C4E", // rojo
  "#E67E22", // naranja
  "#F1C40F", // amarillo
  "#27AE60", // verde
  "#16A085", // verde azulado
  "#2F6FB5", // azul
  "#8E44AD", // morado
  "#EC407A", // rosa
  "#7F8C8D", // gris
  "#141414", // negro
];

export function defaultConfig(): AppConfig {
  return {
    version: CONFIG_VERSION,
    postNames: { ...DEFAULT_POST_NAMES },
    zones: JSON.parse(JSON.stringify(DEFAULT_ZONES)),
  };
}

export async function getConfig(): Promise<AppConfig> {
  const base = defaultConfig();
  const stored = await storage.getItem<AppConfig | null>(K_CONFIG, null);
  if (!stored) return base;

  let merged: AppConfig = {
    version: stored.version ?? 1,
    postNames: { ...base.postNames, ...(stored.postNames ?? {}) },
    zones: mergeZones(base.zones, stored.zones ?? {}),
  };

  // Migración: actualizar nombres/colores viejos que aún tenga el móvil.
  if ((merged.version ?? 1) < CONFIG_VERSION) {
    merged = {
      ...merged,
      zones: migrateZones(merged.zones),
      version: CONFIG_VERSION,
    };
    await saveConfig(merged);
  }

  return merged;
}

function mergeZones(
  base: Record<string, ZoneStyle>,
  override: Record<string, ZoneStyle>,
): Record<string, ZoneStyle> {
  const out: Record<string, ZoneStyle> = {};
  for (const k of ZONE_ORDER) {
    out[k] = { ...base[k], ...(override[k] ?? {}) };
  }
  return out;
}

export async function saveConfig(cfg: AppConfig): Promise<void> {
  await storage.setItem(K_CONFIG, cfg as unknown as Record<string, unknown>);
}

export async function resetConfig(): Promise<AppConfig> {
  await storage.removeItem(K_CONFIG);
  return defaultConfig();
}
