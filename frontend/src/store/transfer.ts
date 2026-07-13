import type { ScheduleMap } from "@/src/data/schedule";
import { getConfig, saveConfig, type AppConfig } from "./config";
import { getHolidays, setHolidays } from "./prefs";
import { loadSchedule, saveSchedule } from "./schedule-store";

const PREFIX = "VIGIA1:";

function encode(obj: unknown): string {
  const json = JSON.stringify(obj);
  // Base64 seguro para acentos/ñ.
  return PREFIX + btoa(unescape(encodeURIComponent(json)));
}

function decode(code: string): any {
  const c = code.trim().replace(/^VIGIA1:/, "");
  const json = decodeURIComponent(escape(atob(c)));
  return JSON.parse(json);
}

// Genera un código con toda la configuración (zonas, nombres, horarios y festivos).
export async function exportConfig(): Promise<string> {
  const [config, schedule, holidays] = await Promise.all([
    getConfig(),
    loadSchedule(),
    getHolidays(),
  ]);
  return encode({ v: 1, config, schedule, holidays });
}

// Aplica un código importado. Devuelve true si es válido.
export async function importConfig(code: string): Promise<boolean> {
  try {
    const data = decode(code);
    if (!data || !data.config || !data.config.zones) return false;
    await saveConfig(data.config as AppConfig);
    if (data.schedule) await saveSchedule(data.schedule as ScheduleMap);
    if (Array.isArray(data.holidays)) await setHolidays(data.holidays);
    return true;
  } catch {
    return false;
  }
}
