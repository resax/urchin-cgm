import { storage } from "@/src/utils/storage";
import type { Post, ShiftId } from "@/src/data/schedule";

const K_POST = "pref_post";
const K_SHIFT = "pref_shift";
const K_HOLIDAYS = "pref_holidays";

export async function getPost(): Promise<Post | null> {
  return (await storage.getItem<string>(K_POST, "")) as Post | null || null;
}
export async function setPost(p: Post): Promise<void> {
  await storage.setItem(K_POST, p);
}

export async function getShift(): Promise<ShiftId | null> {
  const v = await storage.getItem<string>(K_SHIFT, "");
  return (v as ShiftId) || null;
}
export async function setShift(s: ShiftId): Promise<void> {
  await storage.setItem(K_SHIFT, s);
}

export async function getHolidays(): Promise<string[]> {
  return (await storage.getItem<string[]>(K_HOLIDAYS, [])) ?? [];
}
export async function setHolidays(days: string[]): Promise<void> {
  await storage.setItem(K_HOLIDAYS, days);
}
