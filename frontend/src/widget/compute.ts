// Calcula los datos que muestra el widget (zona, color, horario) para el
// puesto guardado. Se usa tanto en el task handler nativo como al actualizar
// desde la app.
import { detectShift, getShiftState, POSTS, type Post } from "@/src/data/schedule";
import { getConfig } from "@/src/store/config";
import { getHolidays, getPost } from "@/src/store/prefs";
import { loadSchedule } from "@/src/store/schedule-store";

export type WidgetData = {
  bg: string;
  fg: string;
  zone: string;
  time: string;
  postLabel: string;
  next: string;
};

export async function computeWidgetData(): Promise<WidgetData> {
  const now = new Date();
  const [config, holidays, post] = await Promise.all([
    getConfig(),
    getHolidays(),
    getPost(),
  ]);
  await loadSchedule();

  if (!post) {
    return {
      bg: "#2C313A",
      fg: "#FFFFFF",
      zone: "Elige puesto",
      time: "Abre la app",
      postLabel: "Mi Puesto",
      next: "",
    };
  }

  const postLabel =
    config.postNames[post as Post] ??
    POSTS.find((p) => p.id === post)?.label ??
    "Puesto";

  const detected = detectShift(now, holidays);
  if (!detected.shift) {
    return {
      bg: "#2C313A",
      fg: "#FFFFFF",
      zone: "Sin turno",
      time: detected.label,
      postLabel,
      next: "",
    };
  }

  const state = getShiftState(detected.shift, post as Post, now, config.zones);
  if (!state.inShift || !state.active) {
    return {
      bg: "#2C313A",
      fg: "#FFFFFF",
      zone: "Turno no activo",
      time: detected.label,
      postLabel,
      next: "",
    };
  }

  const next = state.next
    ? `Luego: ${state.next.style.label} · ${state.next.at}`
    : "Fin del turno";

  return {
    bg: state.active.style.bg,
    fg: state.active.style.fg,
    zone: state.active.style.label,
    time: `${state.active.from} - ${state.active.to}`,
    postLabel,
    next,
  };
}
