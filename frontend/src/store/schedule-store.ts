import { storage } from "@/src/utils/storage";
import {
  getDefaultSchedule,
  setSchedule,
  type Row,
  type ScheduleMap,
  type ShiftId,
} from "@/src/data/schedule";

const K_SCHEDULE = "custom_schedule";

// Carga el cuadrante guardado (si existe) y lo aplica al módulo de datos.
export async function loadSchedule(): Promise<ScheduleMap> {
  const def = getDefaultSchedule();
  const stored = await storage.getItem<ScheduleMap | null>(K_SCHEDULE, null);
  const merged: ScheduleMap = stored ? { ...def, ...stored } : def;
  setSchedule(merged);
  return merged;
}

export async function saveSchedule(map: ScheduleMap): Promise<void> {
  setSchedule(map);
  await storage.setItem(K_SCHEDULE, map as unknown as Record<string, unknown>);
}

// Restablece un turno concreto a sus valores por defecto.
export async function resetShift(
  map: ScheduleMap,
  shift: ShiftId,
): Promise<ScheduleMap> {
  const def = getDefaultSchedule();
  const next: ScheduleMap = { ...map, [shift]: def[shift] };
  await saveSchedule(next);
  return next;
}

export function emptyRow(time = "00:00"): Row {
  return [time, "", "", ""];
}
