import { storage } from "@/src/utils/storage";
import {
  DEFAULT_POST_NAMES,
  DEFAULT_ZONES,
  ZONE_ORDER,
  type Post,
  type ZoneStyle,
} from "@/src/data/schedule";

const K_CONFIG = "custom_config";

export type AppConfig = {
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
    postNames: { ...DEFAULT_POST_NAMES },
    zones: JSON.parse(JSON.stringify(DEFAULT_ZONES)),
  };
}

export async function getConfig(): Promise<AppConfig> {
  const base = defaultConfig();
  const stored = await storage.getItem<AppConfig | null>(K_CONFIG, null);
  if (!stored) return base;
  return {
    postNames: { ...base.postNames, ...(stored.postNames ?? {}) },
    zones: mergeZones(base.zones, stored.zones ?? {}),
  };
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
