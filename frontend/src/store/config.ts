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
const CONFIG_VERSION = 2;

// Renombrados por defecto que deben migrarse (nombre viejo -> nombre nuevo).
const LABEL_MIGRATIONS: Record<string, { from: string; to: string }> = {
  AZUL: { from: "AZUL", to: "Culatón" },
  NARANJA: { from: "NARANJA", to: "RONDA EXTERIOR" },
  ONDA: { from: "ONDA INTERIOR", to: "ONDA INTERIOR" },
};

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

  // Migración: actualizar nombres viejos que aún tenga guardados el móvil.
  if ((merged.version ?? 1) < CONFIG_VERSION) {
    const zones = { ...merged.zones };
    for (const key of Object.keys(LABEL_MIGRATIONS)) {
      const m = LABEL_MIGRATIONS[key];
      if (zones[key] && zones[key].label === m.from) {
        zones[key] = { ...zones[key], label: m.to };
      }
    }
    merged = { ...merged, zones, version: CONFIG_VERSION };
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
