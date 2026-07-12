import { storage } from "@/src/utils/storage";
import type { Post } from "@/src/data/schedule";

const K_POST = "pref_post";
const K_SHIFT = "pref_shift";
const K_HOLIDAYS = "pref_holidays";

export async function getPost(): Promise<Post | null> {
  return (await storage.getItem<string>(K_POST, "")) as Post | null || null;
}
export async function setPost(p: Post): Promise<void> {
  await storage.setItem(K_POST, p);
}

// Modo de turno: "auto" (detección automática) o un ShiftId concreto (manual).
export async function getMode(): Promise<string> {
  const v = await storage.getItem<string>(K_SHIFT, "auto");
  return v || "auto";
}
export async function setMode(m: string): Promise<void> {
  await storage.setItem(K_SHIFT, m);
}

export async function getHolidays(): Promise<string[]> {
  return (await storage.getItem<string[]>(K_HOLIDAYS, [])) ?? [];
}
export async function setHolidays(days: string[]): Promise<void> {
  await storage.setItem(K_HOLIDAYS, days);
}
