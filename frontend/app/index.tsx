import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  cellDisplay,
  detectShift,
  getRows,
  getShiftState,
  POSTS,
  SHIFTS,
  styleForCell,
  activeRowIndex,
  type Post,
  type ShiftId,
} from "@/src/data/schedule";
import { useNow } from "@/src/hooks/use-now";
import {
  getHolidays,
  getMode,
  getPost,
  setMode as saveMode,
  setPost as savePost,
} from "@/src/store/prefs";
import { defaultConfig, getConfig, type AppConfig } from "@/src/store/config";

function todayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export default function Index() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();

  const [ready, setReady] = useState(false);
  const [post, setPostState] = useState<Post | null>(null);
  const [mode, setModeState] = useState<string>("auto");
  const [holidays, setHolidaysState] = useState<string[]>([]);
  const [config, setConfigState] = useState<AppConfig>(defaultConfig());

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      (async () => {
        const [p, m, h, c] = await Promise.all([
          getPost(),
          getMode(),
          getHolidays(),
          getConfig(),
        ]);
        if (!alive) return;
        setPostState(p);
        setModeState(m);
        setHolidaysState(h);
        setConfigState(c);
        setReady(true);
      })();
      return () => {
        alive = false;
      };
    }, []),
  );

  const choosePost = async (p: Post) => {
    setPostState(p);
    await savePost(p);
  };

  const chooseMode = async (m: string) => {
    setModeState(m);
    await saveMode(m);
  };

  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;

  // ---- Selector de puesto (primera vez) ----
  if (ready && !post) {
    return (
      <View style={[styles.picker, { paddingTop: insets.top + 40 }]}>
        <StatusBar style="light" />
        <Ionicons name="shield-checkmark" size={54} color="#4C8DD6" />
        <Text style={styles.pickerTitle}>Elige tu puesto</Text>
        <Text style={styles.pickerSub}>
          Este móvil quedará configurado con este puesto. Podrás cambiarlo en
          Ajustes.
        </Text>
        <View style={styles.pickerList}>
          {POSTS.map((p) => (
            <Pressable
              key={p.id}
              testID={`pick-post-${p.id}`}
              style={styles.pickerBtn}
              onPress={() => choosePost(p.id)}
            >
              <Text style={styles.pickerBtnText}>{config.postNames[p.id]}</Text>
              <Ionicons name="chevron-forward" size={22} color="#8A93A2" />
            </Pressable>
          ))}
        </View>
      </View>
    );
  }

  if (!ready || !post) {
    return <View style={styles.loading} />;
  }

  const postName = config.postNames[post];
  const detected = detectShift(now, holidays);
  const effShift: ShiftId | null =
    mode === "auto" ? detected.shift : (mode as ShiftId);
  const state = effShift ? getShiftState(effShift, post, now, config.zones) : null;
  const rows = effShift ? getRows(effShift) : [];
  const activeIdx = effShift ? activeRowIndex(effShift, now) : -1;
  const col = post === "exterior" ? 1 : post === "ampliacion" ? 2 : 3;
  const isHoliday = holidays.includes(todayKey(now));

  const bigStyle = state?.active ? state.active.style : styleForCell("", config.zones);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* Cabecera fija */}
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <View>
          <Text style={styles.hTitle}>Mi Puesto</Text>
          <Pressable
            testID="header-change-post"
            onPress={() => router.push("/settings")}
            style={styles.postChip}
          >
            <Ionicons name="person" size={13} color="#B9C2D0" />
            <Text style={styles.postChipText}>{postName}</Text>
          </Pressable>
        </View>
        <View style={styles.hRight}>
          <Text testID="clock" style={styles.clock}>
            {clock}
          </Text>
          <Pressable
            testID="open-settings"
            onPress={() => router.push("/settings")}
            hitSlop={10}
            style={styles.gear}
          >
            <Ionicons name="settings-sharp" size={22} color="#C7CFDA" />
          </Pressable>
        </View>
      </View>

      {/* Selector de turno: Auto (por defecto) + manual */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}
      >
        <Pressable
          testID="shift-auto"
          onPress={() => chooseMode("auto")}
          style={[styles.chip, styles.chipAuto, mode === "auto" && styles.chipSel]}
        >
          <Ionicons
            name="sparkles"
            size={15}
            color={mode === "auto" ? "#12151B" : "#4C8DD6"}
          />
          <View>
            <Text style={[styles.chipLabel, mode === "auto" && styles.chipLabelSel]}>
              Automático
            </Text>
            <Text style={[styles.chipSub, mode === "auto" && styles.chipSubSel]}>
              {detected.label}
            </Text>
          </View>
        </Pressable>
        {SHIFTS.map((s) => {
          const sel = s.id === mode;
          return (
            <Pressable
              key={s.id}
              testID={`shift-${s.id}`}
              onPress={() => chooseMode(s.id)}
              style={[styles.chip, sel && styles.chipSel]}
            >
              <Text style={[styles.chipLabel, sel && styles.chipLabelSel]}>
                {s.label}
              </Text>
              <Text style={[styles.chipSub, sel && styles.chipSubSel]}>
                {s.sub}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {isHoliday && (
          <View testID="holiday-banner" style={styles.holiday}>
            <Ionicons name="star" size={14} color="#F1C40F" />
            <Text style={styles.holidayText}>Hoy está marcado como festivo</Text>
          </View>
        )}

        {/* WIDGET grande */}
        <View
          testID="big-widget"
          style={[styles.big, { backgroundColor: bigStyle.bg }]}
        >
          {state?.inShift && state.active ? (
            <>
              <Text style={[styles.bigMini, { color: bigStyle.fg }]}>
                AHORA ESTÁS EN
              </Text>
              <View style={styles.bigZoneRow}>
                <Text
                  testID="big-zone"
                  adjustsFontSizeToFit
                  numberOfLines={1}
                  minimumFontScale={0.5}
                  style={[styles.bigZone, { color: bigStyle.fg }]}
                >
                  {bigStyle.label}
                </Text>
                {state.active.tag && (
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>{state.active.tag}</Text>
                  </View>
                )}
              </View>
              <View style={styles.bigTimeRow}>
                <Ionicons name="time-outline" size={18} color={bigStyle.fg} />
                <Text
                  testID="big-time"
                  style={[styles.bigTime, { color: bigStyle.fg }]}
                >
                  {state.active.from} — {state.active.to}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Ionicons
                name={detected.isNight ? "moon-outline" : "sunny-outline"}
                size={40}
                color={bigStyle.fg}
              />
              <Text
                style={[
                  styles.bigZone,
                  { color: bigStyle.fg, marginTop: 8, fontSize: 30 },
                ]}
              >
                {effShift ? "Turno no activo" : "Sin turno ahora"}
              </Text>
              <Text style={[styles.bigMini, { color: bigStyle.fg, marginTop: 6 }]}>
                {mode === "auto" ? detected.label : "Selecciona el turno arriba"}
              </Text>
            </>
          )}
        </View>

        {/* A continuación */}
        {state?.inShift && (
          <View style={styles.next}>
            {state.next ? (
              <>
                <View
                  style={[styles.nextDot, { backgroundColor: state.next.style.bg }]}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.nextLabel}>A LAS {state.next.at}</Text>
                  <Text testID="next-zone" style={styles.nextZone}>
                    {state.next.style.label}
                    {state.next.tag ? ` (${state.next.tag})` : ""}
                  </Text>
                </View>
                <Ionicons name="arrow-forward" size={20} color="#8A93A2" />
              </>
            ) : (
              <Text style={styles.nextZone}>Fin del turno</Text>
            )}
          </View>
        )}

        {/* Cuadrante completo del puesto */}
        {effShift && (
          <>
            <Text style={styles.listTitle}>Cuadrante · {postName}</Text>
            <View style={styles.list}>
          {rows.map((r, i) => {
            const cell = r[col];
            const st = styleForCell(cell);
            const active = i === activeIdx;
            return (
              <View
                key={r[0]}
                testID={active ? "row-active" : undefined}
                style={[styles.rowItem, active && styles.rowActive]}
              >
                <Text style={[styles.rowTime, active && styles.rowTimeActive]}>
                  {r[0]}
                </Text>
                <View style={[styles.rowSwatch, { backgroundColor: st.bg }]} />
                <Text style={[styles.rowZone, active && styles.rowZoneActive]}>
                  {cellDisplay(cell, config.zones)}
                </Text>
                {active && (
                  <Ionicons name="caret-back" size={16} color="#4C8DD6" />
                )}
              </View>
            );
          })}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#12151B" },
  loading: { flex: 1, backgroundColor: "#12151B" },

  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "#12151B",
  },
  hTitle: { color: "#F2F5F9", fontSize: 24, fontWeight: "800" },
  postChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 6,
    backgroundColor: "#1E232C",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  postChipText: { color: "#B9C2D0", fontSize: 13, fontWeight: "600" },
  hRight: { alignItems: "flex-end", gap: 8, flexDirection: "row" },
  clock: { color: "#F2F5F9", fontSize: 26, fontWeight: "800", fontVariant: ["tabular-nums"] },
  gear: { padding: 4, marginTop: 2 },

  chipRow: { flexGrow: 0, backgroundColor: "#12151B" },
  chipRowContent: { paddingHorizontal: 16, paddingBottom: 12, gap: 8 },
  chip: {
    flexShrink: 0,
    height: 56,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#1E232C",
    borderWidth: 1,
    borderColor: "#2A303B",
  },
  chipSel: { backgroundColor: "#EAF1FA", borderColor: "#EAF1FA" },
  chipAuto: { flexDirection: "row", alignItems: "center", gap: 8 },
  chipLabel: { color: "#E4E9F0", fontSize: 15, fontWeight: "700" },
  chipLabelSel: { color: "#12151B" },
  chipSub: { color: "#8A93A2", fontSize: 11, fontWeight: "600", marginTop: 1 },
  chipSubSel: { color: "#5A6472" },

  holiday: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#2A2718",
    borderRadius: 12,
    padding: 12,
    marginBottom: 14,
  },
  holidayText: { color: "#EBD98A", fontSize: 13, fontWeight: "600" },

  big: {
    borderRadius: 24,
    paddingVertical: 40,
    paddingHorizontal: 24,
    alignItems: "center",
    minHeight: 230,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  bigMini: { fontSize: 13, fontWeight: "700", letterSpacing: 1.5, opacity: 0.85 },
  bigZoneRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 8,
    alignSelf: "stretch",
    paddingHorizontal: 8,
  },
  bigZone: {
    fontSize: 46,
    fontWeight: "900",
    letterSpacing: 1,
    flexShrink: 1,
    textAlign: "center",
  },
  tagBadge: {
    backgroundColor: "rgba(255,255,255,0.28)",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  tagText: { color: "#FFFFFF", fontSize: 20, fontWeight: "900" },
  bigTimeRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 16 },
  bigTime: { fontSize: 22, fontWeight: "800", fontVariant: ["tabular-nums"] },

  next: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#1E232C",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  nextDot: { width: 16, height: 16, borderRadius: 8 },
  nextLabel: { color: "#8A93A2", fontSize: 11, fontWeight: "700", letterSpacing: 1 },
  nextZone: { color: "#E4E9F0", fontSize: 17, fontWeight: "700", marginTop: 2 },

  listTitle: {
    color: "#8A93A2",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 10,
    textTransform: "uppercase",
  },
  list: { backgroundColor: "#1A1E26", borderRadius: 16, overflow: "hidden" },
  rowItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: "#22272F",
  },
  rowActive: { backgroundColor: "#232B37" },
  rowTime: {
    color: "#9AA3B0",
    fontSize: 14,
    fontWeight: "700",
    width: 48,
    fontVariant: ["tabular-nums"],
  },
  rowTimeActive: { color: "#EAF1FA" },
  rowSwatch: { width: 14, height: 14, borderRadius: 4 },
  rowZone: { color: "#C7CFDA", fontSize: 15, fontWeight: "600", flex: 1 },
  rowZoneActive: { color: "#FFFFFF", fontWeight: "800" },

  picker: {
    flex: 1,
    backgroundColor: "#12151B",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  pickerTitle: {
    color: "#F2F5F9",
    fontSize: 26,
    fontWeight: "800",
    marginTop: 20,
  },
  pickerSub: {
    color: "#8A93A2",
    fontSize: 14,
    textAlign: "center",
    marginTop: 10,
    lineHeight: 20,
  },
  pickerList: { width: "100%", marginTop: 32, gap: 12 },
  pickerBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1E232C",
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 20,
  },
  pickerBtnText: { color: "#F2F5F9", fontSize: 18, fontWeight: "700" },
});
