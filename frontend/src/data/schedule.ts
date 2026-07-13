// Cuadrante de vigilancia — todos los datos están aquí, en local.
// Cada fila: [hora, EXTERIOR/CANERO, AMPLIACION, INTERIOR]

export type Post = "exterior" | "ampliacion" | "interior";
export type ShiftId =
  | "dia_finde"
  | "noche_sab"
  | "noche_dom"
  | "noche_lj"
  | "noche_vie";

export const POSTS: { id: Post; label: string; short: string }[] = [
  { id: "exterior", label: "Canero / Exterior", short: "Canero" },
  { id: "ampliacion", label: "Ampliación", short: "Ampliación" },
  { id: "interior", label: "Interior", short: "Interior" },
];

export const SHIFTS: {
  id: ShiftId;
  label: string;
  sub: string;
  night: boolean;
}[] = [
  { id: "dia_finde", label: "Día", sub: "Finde / Festivo", night: false },
  { id: "noche_sab", label: "Noche", sub: "Sáb. / Festivo", night: true },
  { id: "noche_dom", label: "Noche", sub: "Domingo", night: true },
  { id: "noche_lj", label: "Noche", sub: "Lun. a Jue.", night: true },
  { id: "noche_vie", label: "Noche", sub: "Viernes", night: true },
];

export type Row = [string, string, string, string];
export type ScheduleMap = Record<ShiftId, Row[]>;

const DATA: Record<ShiftId, Row[]> = {
  dia_finde: [
    ["07:00", "GARITA", "AZUL", "NARANJA"],
    ["07:30", "GARITA", "AZUL", "AMARILLA"],
    ["08:00", "GARITA", "AZUL", "VALLADO"],
    ["08:30", "GARITA", "AZUL", "AMARILLA"],
    ["09:00", "NARANJA", "GARITA", "AZUL"],
    ["09:30", "AMARILLA", "GARITA", "AZUL"],
    ["10:00", "NARANJA", "GARITA", "AZUL"],
    ["10:30", "AMARILLA", "GARITA", "AZUL"],
    ["11:00", "AZUL", "NARANJA", "GARITA"],
    ["11:30", "AZUL", "AMARILLA", "GARITA"],
    ["12:00", "AZUL", "NARANJA", "GARITA"],
    ["12:30", "AZUL", "AMARILLA", "GARITA"],
    ["13:00", "GARITA", "AZUL", "NARANJA"],
    ["13:30", "GARITA", "AZUL", "AMARILLA"],
    ["14:00", "COMIDA", "AZUL", "NARANJA"],
    ["14:30", "GARITA", "AZUL", "COMIDA"],
    ["15:00", "NARANJA", "COMIDA", "AZUL"],
    ["15:30", "AMARILLA", "GARITA", "AZUL"],
    ["16:00", "NARANJA", "GARITA", "AZUL"],
    ["16:30", "AMARILLA", "GARITA", "AZUL"],
    ["17:00", "GARITA", "NARANJA", "AZUL"],
    ["17:30", "GARITA", "AMARILLA", "AZUL"],
    ["18:00", "GARITA", "NARANJA", "AZUL"],
    ["18:30", "GARITA", "AMARILLA", "AZUL"],
  ],
  noche_sab: [
    ["19:00", "GARITA", "AZUL (B)", "NARANJA (A)"],
    ["19:30", "GARITA", "AZUL (B)", "AMARILLA (A)"],
    ["20:00", "GARITA", "AZUL (B)", "NARANJA (A)"],
    ["20:30", "GARITA", "AZUL (B)", "AMARILLA (A)"],
    ["21:00", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["21:30", "AMARILLA (B)", "GARITA", "AZUL (A)"],
    ["22:00", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["22:30", "AMARILLA (B)", "GARITA", "AZUL (A)"],
    ["23:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["23:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["00:00", "AZUL (B)", "NARANJA (A)", "CENA"],
    ["00:30", "AZUL (B)", "CENA", "GARITA"],
    ["01:00", "CENA", "AZUL (A)", "NARANJA (B)"],
    ["01:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["02:00", "GARITA", "AZUL (A)", "NARANJA (B)"],
    ["02:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["03:00", "NARANJA (B)", "AZUL (A)", "GARITA"],
    ["03:30", "AMARILLA (B)", "AZUL (A)", "GARITA"],
    ["04:00", "NARANJA (B)", "AZUL (A)", "GARITA"],
    ["04:30", "AMARILLA (B)", "AZUL (A)", "GARITA"],
    ["05:00", "GARITA", "NARANJA", "AZUL"],
    ["05:30", "GARITA", "AMARILLA", "AZUL"],
    ["06:00", "GARITA", "NARANJA", "AZUL"],
    ["06:30", "GARITA", "AMARILLA", "AZUL"],
  ],
  noche_dom: [
    ["19:00", "GARITA", "AZUL (A)", "NARANJA (B)"],
    ["19:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["20:00", "GARITA", "AZUL (A)", "NARANJA (B)"],
    ["20:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["21:00", "NARANJA (A)", "GARITA", "AZUL (B)"],
    ["21:30", "AMARILLA (A)", "GARITA", "AZUL (B)"],
    ["22:00", "GARITA", "NARANJA (A)", "AZUL (B)"],
    ["22:30", "GARITA", "AMARILLA (A)", "AZUL (B)"],
    ["23:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["23:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["00:00", "AZUL (B)", "NARANJA (A)", "CENA"],
    ["00:30", "AZUL (B)", "CENA", "GARITA"],
    ["01:00", "CENA", "NARANJA (B)", "AZUL (A)"],
    ["01:30", "GARITA", "AMARILLA (B)", "AZUL (A)"],
    ["02:00", "GARITA", "NARANJA (B)", "AZUL (A)"],
    ["02:30", "GARITA", "AZUL (B)", "AMARILLA (B)"],
    ["03:00", "NARANJA (B)", "AZUL (B)", "GARITA"],
    ["03:30", "AMARILLA (B)", "AZUL (B)", "GARITA"],
    ["04:00", "NARANJA (B)", "", "AZUL"],
    ["04:30", "GARITA", "", "AZUL"],
    ["05:00", "GARITA", "", "AMARILLA"],
    ["05:30", "GARITA", "", ""],
    ["06:00", "GARITA", "", ""],
    ["06:30", "GARITA", "", ""],
  ],
  noche_lj: [
    ["19:00", "", "AZUL (A)", ""],
    ["19:30", "", "AZUL (A)", ""],
    ["20:00", "", "AZUL (A)", ""],
    ["20:30", "", "AZUL (A)", "AMARILLA (B)"],
    ["21:00", "", "AMARILLA (A)", "AZUL (B)"],
    ["21:30", "", "NARANJA (A)", "AZUL (B)"],
    ["22:00", "", "AMARILLA (A)", "AZUL (B)"],
    ["22:30", "", "NARANJA (A)", "AZUL (B)"],
    ["23:00", "GARITA", "CENA", "AZUL (B)"],
    ["23:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["00:00", "GARITA", "AZUL (A)", "CENA"],
    ["00:30", "GARITA", "AZUL (A)", "ONDA INTERIOR"],
    ["01:00", "GARITA", "AZUL (A)", "NARANJA"],
    ["01:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["02:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["02:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["03:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["03:30", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["04:00", "AMARILLA (B)", "GARITA", "AZUL (A)"],
    ["04:30", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["05:00", "GARITA", "", "AZUL (A)"],
    ["05:30", "GARITA", "", "NARANJA"],
    ["06:00", "GARITA", "", "AMARILLA"],
    ["06:30", "GARITA", "", ""],
  ],
  noche_vie: [
    ["19:00", "", "AZUL (A)", ""],
    ["19:30", "", "AZUL (A)", ""],
    ["20:00", "", "AZUL (A)", ""],
    ["20:30", "", "AZUL (A)", "AMARILLA (B)"],
    ["21:00", "", "AMARILLA (A)", "AZUL (B)"],
    ["21:30", "", "NARANJA (A)", "AZUL (B)"],
    ["22:00", "", "AMARILLA (A)", "AZUL (B)"],
    ["22:30", "", "NARANJA (A)", "AZUL (B)"],
    ["23:00", "GARITA", "CENA", "AZUL (B)"],
    ["23:30", "GARITA", "AZUL (A)", "AMARILLA (B)"],
    ["00:00", "GARITA", "AZUL (A)", "CENA"],
    ["00:30", "GARITA", "AZUL (A)", "ONDA INTERIOR"],
    ["01:00", "GARITA", "AZUL (A)", "NARANJA"],
    ["01:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["02:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["02:30", "AZUL (B)", "AMARILLA (A)", "GARITA"],
    ["03:00", "AZUL (B)", "NARANJA (A)", "GARITA"],
    ["03:30", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["04:00", "AMARILLA (B)", "GARITA", "AZUL (A)"],
    ["04:30", "NARANJA (B)", "GARITA", "AZUL (A)"],
    ["05:00", "GARITA", "AZUL", "AZUL (A)"],
    ["05:30", "GARITA", "AZUL", "NARANJA"],
    ["06:00", "GARITA", "AZUL", "AMARILLA"],
    ["06:30", "GARITA", "AZUL", "NARANJA"],
  ],
};

export type ZoneStyle = { bg: string; fg: string; label: string };

// Zonas por defecto. NARANJA y AMARILLA quedan unificadas como "Ronda exterior"
// (la clave AMARILLA se normaliza a NARANJA en baseKey).
export const DEFAULT_ZONES: Record<string, ZoneStyle> = {
  GARITA: { bg: "#27AE60", fg: "#FFFFFF", label: "GARITA" },
  AZUL: { bg: "#2F6FB5", fg: "#FFFFFF", label: "CULATON" },
  NARANJA: { bg: "#E67E22", fg: "#FFFFFF", label: "RONDA EXTERIOR" },
  VALLADO: { bg: "#7F8C8D", fg: "#FFFFFF", label: "VALLADO" },
  COMIDA: { bg: "#EC407A", fg: "#FFFFFF", label: "COMIDA" },
  CENA: { bg: "#EC407A", fg: "#FFFFFF", label: "CENA" },
  ONDA: { bg: "#F1C40F", fg: "#1A1A1A", label: "RONDA INTERIOR" },
};

// Orden y nombres largos para la pantalla de personalización.
export const ZONE_ORDER = [
  "GARITA",
  "AZUL",
  "NARANJA",
  "VALLADO",
  "COMIDA",
  "CENA",
  "ONDA",
] as const;

export const DEFAULT_POST_NAMES: Record<Post, string> = {
  exterior: "Canero / Exterior",
  ampliacion: "Ampliación",
  interior: "Interior",
};

const REST_STYLE: ZoneStyle = {
  bg: "#2C313A",
  fg: "#9AA3B0",
  label: "SIN RONDA",
};

// Devuelve la clave base de una celda ("AZUL (B)" -> "AZUL", "" -> null).
// AMARILLA se unifica con NARANJA (Ronda exterior).
function baseKey(cell: string): string | null {
  const c = cell.trim();
  if (!c) return null;
  if (c.startsWith("ONDA")) return "ONDA";
  const k = c.replace(/\s*\(.*\)\s*/, "").trim().toUpperCase();
  return k === "AMARILLA" ? "NARANJA" : k;
}

// (A)/(B) eliminados a petición del usuario: no se muestra ninguna etiqueta.
function tagOf(_cell: string): string | null {
  return null;
}

function colFor(post: Post): 1 | 2 | 3 {
  return post === "exterior" ? 1 : post === "ampliacion" ? 2 : 3;
}

function toMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

// Minuto ajustado (turnos de noche: las horas de madrugada suman 24h)
function adjMin(t: string, night: boolean): number {
  const h = Number(t.split(":")[0]);
  const base = toMin(t);
  return night && h < 12 ? base + 1440 : base;
}

export type Assignment = {
  style: ZoneStyle;
  tag: string | null;
  from: string;
  to: string;
};

export type ShiftState = {
  inShift: boolean;
  active: Assignment | null;
  next: { style: ZoneStyle; tag: string | null; at: string } | null;
};

export function styleForCell(
  cell: string,
  zones: Record<string, ZoneStyle> = DEFAULT_ZONES,
): ZoneStyle {
  const key = baseKey(cell);
  if (!key) return REST_STYLE;
  return zones[key] ?? DEFAULT_ZONES[key] ?? REST_STYLE;
}

// Cuadrante activo (mutable): arranca con los datos por defecto y se sustituye
// por el guardado del usuario al cargar la app (ver src/store/schedule-store.ts).
let SCHEDULE: ScheduleMap = getDefaultSchedule();

export function getDefaultSchedule(): ScheduleMap {
  return JSON.parse(JSON.stringify(DATA)) as ScheduleMap;
}

export function setSchedule(map: ScheduleMap): void {
  SCHEDULE = map;
}

export function getRows(shift: ShiftId): Row[] {
  return SCHEDULE[shift];
}

// Índice de la fila activa según la hora actual (o -1 si el turno no está activo)
export function activeRowIndex(shift: ShiftId, now: Date): number {
  const meta = SHIFTS.find((s) => s.id === shift)!;
  const rows = SCHEDULE[shift];
  const start = meta.night ? 1140 : 420; // 19:00 o 07:00
  const end = meta.night ? 1860 : 1140; // 07:00 (día sig.) o 19:00

  let nowAdj = now.getHours() * 60 + now.getMinutes();
  if (meta.night && now.getHours() < 12) nowAdj += 1440;

  if (nowAdj < start || nowAdj >= end) return -1;

  let idx = -1;
  for (let i = 0; i < rows.length; i++) {
    if (adjMin(rows[i][0], meta.night) <= nowAdj) idx = i;
    else break;
  }
  return idx;
}

export function getShiftState(
  shift: ShiftId,
  post: Post,
  now: Date,
  zones: Record<string, ZoneStyle> = DEFAULT_ZONES,
): ShiftState {
  const meta = SHIFTS.find((s) => s.id === shift)!;
  const rows = SCHEDULE[shift];
  const col = colFor(post);
  const endTime = meta.night ? "07:00" : "19:00";
  const idx = activeRowIndex(shift, now);

  if (idx < 0) {
    return { inShift: false, active: null, next: null };
  }

  const key = baseKey(rows[idx][col]);

  // Bloque contiguo con la misma zona
  let first = idx;
  while (first > 0 && baseKey(rows[first - 1][col]) === key) first--;
  let last = idx;
  while (last < rows.length - 1 && baseKey(rows[last + 1][col]) === key) last++;

  const from = rows[first][0];
  const to = last < rows.length - 1 ? rows[last + 1][0] : endTime;

  const active: Assignment = {
    style: styleForCell(rows[idx][col], zones),
    tag: tagOf(rows[idx][col]),
    from,
    to,
  };

  let next: ShiftState["next"] = null;
  if (last < rows.length - 1) {
    next = {
      style: styleForCell(rows[last + 1][col], zones),
      tag: tagOf(rows[last + 1][col]),
      at: rows[last + 1][0],
    };
  }

  return { inShift: true, active, next };
}

export function cellDisplay(
  cell: string,
  zones: Record<string, ZoneStyle> = DEFAULT_ZONES,
): string {
  const st = styleForCell(cell, zones);
  const tag = tagOf(cell);
  if (baseKey(cell) === null) return "—";
  return tag ? `${st.label} (${tag})` : st.label;
}


// Clave YYYY-MM-DD de una fecha (para comparar con festivos guardados)
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export type Detection = {
  shift: ShiftId | null; // null = no hay turno (día entre semana)
  isNight: boolean;
  label: string; // texto descriptivo del turno detectado
};

// Detecta automáticamente el turno según fecha, hora y festivos marcados.
// Regla de noche: la noche pertenece al día en que EMPIEZA (19:00 -> 07:00).
export function detectShift(now: Date, holidays: string[]): Detection {
  const h = now.getHours();
  const isFest = (d: Date) => holidays.includes(dateKey(d));

  // NOCHE: 19:00 - 06:59
  if (h >= 19 || h < 7) {
    const start = new Date(now);
    if (h < 7) start.setDate(start.getDate() - 1); // pertenece a la noche de ayer
    const wd = start.getDay(); // 0=Dom ... 6=Sáb
    const fest = isFest(start);

    let shift: ShiftId;
    if (fest) shift = "noche_sab";
    else if (wd === 5) shift = "noche_vie";
    else if (wd === 6) shift = "noche_sab";
    else if (wd === 0) shift = "noche_dom";
    else shift = "noche_lj";

    const sub = SHIFTS.find((s) => s.id === shift)!.sub;
    return { shift, isNight: true, label: `Noche · ${fest ? "Festivo" : sub}` };
  }

  // DÍA: 07:00 - 18:59
  const wd = now.getDay();
  const fest = isFest(now);
  if (fest || wd === 0 || wd === 6) {
    return {
      shift: "dia_finde",
      isNight: false,
      label: `Día · ${fest ? "Festivo" : "Finde"}`,
    };
  }
  return {
    shift: null,
    isNight: false,
    label: "Entre semana · sin turno de día",
  };
}
