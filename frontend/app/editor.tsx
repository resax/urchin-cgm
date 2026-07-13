import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  cellDisplay,
  getDefaultSchedule,
  POSTS,
  SHIFTS,
  styleForCell,
  ZONE_ORDER,
  type Post,
  type ScheduleMap,
  type ShiftId,
} from "@/src/data/schedule";
import {
  defaultConfig,
  getConfig,
  type AppConfig,
} from "@/src/store/config";
import {
  emptyRow,
  loadSchedule,
  resetShift,
  saveSchedule,
} from "@/src/store/schedule-store";

const COL: Record<Post, 1 | 2 | 3> = {
  exterior: 1,
  ampliacion: 2,
  interior: 3,
};

export default function Editor() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [map, setMap] = useState<ScheduleMap>(getDefaultSchedule());
  const [config, setConfig] = useState<AppConfig>(defaultConfig());
  const [shift, setShift] = useState<ShiftId>("dia_finde");
  const [post, setPost] = useState<Post>("exterior");

  // pickers
  const [zonePick, setZonePick] = useState<number | null>(null);
  const [timeEdit, setTimeEdit] = useState<number | null>(null);
  const [timeVal, setTimeVal] = useState("");

  useEffect(() => {
    loadSchedule().then(setMap);
    getConfig().then(setConfig);
  }, []);

  const col = COL[post];
  const rows = map[shift] ?? [];

  const persist = (next: ScheduleMap) => {
    setMap(next);
    saveSchedule(next);
  };

  const setCell = (rowIdx: number, value: string) => {
    const nextRows = rows.map((r, i) =>
      i === rowIdx
        ? ((r.map((c, ci) => (ci === col ? value : c)) as unknown) as typeof r)
        : r,
    );
    persist({ ...map, [shift]: nextRows });
  };

  const setTime = (rowIdx: number, value: string) => {
    const nextRows = rows.map((r, i) =>
      i === rowIdx
        ? (([value, r[1], r[2], r[3]] as unknown) as typeof r)
        : r,
    );
    persist({ ...map, [shift]: nextRows });
  };

  const deleteRow = (rowIdx: number) => {
    persist({ ...map, [shift]: rows.filter((_, i) => i !== rowIdx) });
  };

  const addRow = () => {
    const last = rows[rows.length - 1];
    const t = last ? last[0] : "00:00";
    persist({ ...map, [shift]: [...rows, emptyRow(t)] });
  };

  const doReset = async () => {
    const next = await resetShift(map, shift);
    setMap(next);
  };

  const openTime = (rowIdx: number) => {
    setTimeVal(rows[rowIdx][0]);
    setTimeEdit(rowIdx);
  };

  const zonesList = ["", ...ZONE_ORDER];

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          testID="editor-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color="#E4E9F0" />
        </Pressable>
        <Text style={styles.hTitle}>Editar horarios</Text>
        <Pressable testID="reset-shift" onPress={doReset} hitSlop={12}>
          <Text style={styles.reset}>Restablecer</Text>
        </Pressable>
      </View>

      {/* Selector de turno */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipRow}
        contentContainerStyle={styles.chipRowContent}
      >
        {SHIFTS.map((s) => {
          const sel = s.id === shift;
          return (
            <Pressable
              key={s.id}
              testID={`edit-shift-${s.id}`}
              onPress={() => setShift(s.id)}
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

      {/* Selector de puesto */}
      <View style={styles.postRow}>
        {POSTS.map((p) => {
          const sel = p.id === post;
          return (
            <Pressable
              key={p.id}
              testID={`edit-post-${p.id}`}
              onPress={() => setPost(p.id)}
              style={[styles.postPill, sel && styles.postPillSel]}
            >
              <Text
                numberOfLines={1}
                style={[styles.postPillText, sel && styles.postPillTextSel]}
              >
                {config.postNames[p.id]}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 90 }}
        showsVerticalScrollIndicator={false}
      >
        {rows.map((r, i) => {
          const cell = r[col];
          const st = styleForCell(cell, config.zones);
          return (
            <View key={i} style={styles.editRow}>
              <Pressable
                testID={`edit-time-${i}`}
                onPress={() => openTime(i)}
                style={styles.timeBtn}
              >
                <Text style={styles.timeText}>{r[0]}</Text>
              </Pressable>
              <Pressable
                testID={`edit-cell-${i}`}
                onPress={() => setZonePick(i)}
                style={[styles.zoneBtn, { backgroundColor: st.bg }]}
              >
                <Text
                  numberOfLines={1}
                  style={[styles.zoneBtnText, { color: st.fg }]}
                >
                  {cellDisplay(cell, config.zones)}
                </Text>
                <Ionicons name="chevron-down" size={16} color={st.fg} />
              </Pressable>
              <Pressable
                testID={`edit-delete-${i}`}
                onPress={() => deleteRow(i)}
                hitSlop={8}
                style={styles.delBtn}
              >
                <Ionicons name="trash-outline" size={20} color="#EF5C4E" />
              </Pressable>
            </View>
          );
        })}

        <Pressable testID="add-row" onPress={addRow} style={styles.addBtn}>
          <Ionicons name="add-circle" size={20} color="#4C8DD6" />
          <Text style={styles.addText}>Añadir tramo</Text>
        </Pressable>
      </ScrollView>

      {/* Modal selector de zona */}
      <Modal
        visible={zonePick !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setZonePick(null)}
      >
        <Pressable style={styles.backdrop} onPress={() => setZonePick(null)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>Elige la zona</Text>
            <ScrollView style={{ maxHeight: 380 }}>
              {zonesList.map((key) => {
                const st = styleForCell(key, config.zones);
                return (
                  <Pressable
                    key={key || "none"}
                    testID={`zone-opt-${key || "none"}`}
                    onPress={() => {
                      if (zonePick !== null) setCell(zonePick, key);
                      setZonePick(null);
                    }}
                    style={styles.zoneOpt}
                  >
                    <View
                      style={[styles.zoneSwatch, { backgroundColor: st.bg }]}
                    />
                    <Text style={styles.zoneOptText}>
                      {key ? st.label : "Sin ronda"}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Modal editar hora */}
      <Modal
        visible={timeEdit !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setTimeEdit(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.backdrop}
        >
          <Pressable style={styles.backdropFill} onPress={() => setTimeEdit(null)} />
          <View style={styles.timeSheet}>
            <Text style={styles.sheetTitle}>Hora del tramo</Text>
            <TextInput
              testID="time-input"
              style={styles.timeInput}
              value={timeVal}
              onChangeText={setTimeVal}
              placeholder="HH:MM"
              placeholderTextColor="#5A6472"
              keyboardType="numbers-and-punctuation"
              maxLength={5}
            />
            <Pressable
              testID="time-save"
              style={styles.saveBtn}
              onPress={() => {
                if (timeEdit !== null && /^\d{1,2}:\d{2}$/.test(timeVal)) {
                  const [h, m] = timeVal.split(":");
                  const norm = `${h.padStart(2, "0")}:${m}`;
                  setTime(timeEdit, norm);
                }
                setTimeEdit(null);
              }}
            >
              <Text style={styles.saveBtnText}>Guardar</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#12151B" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingBottom: 10,
  },
  back: { padding: 2 },
  hTitle: { color: "#F2F5F9", fontSize: 19, fontWeight: "800" },
  reset: { color: "#EF5C4E", fontSize: 14, fontWeight: "700" },

  chipRow: { flexGrow: 0 },
  chipRowContent: { paddingHorizontal: 16, paddingBottom: 10, gap: 8 },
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
  chipLabel: { color: "#E4E9F0", fontSize: 15, fontWeight: "700" },
  chipLabelSel: { color: "#12151B" },
  chipSub: { color: "#8A93A2", fontSize: 11, fontWeight: "600", marginTop: 1 },
  chipSubSel: { color: "#5A6472" },

  postRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  postPill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#1E232C",
    alignItems: "center",
  },
  postPillSel: { backgroundColor: "#2F6FB5" },
  postPillText: { color: "#B9C2D0", fontSize: 13, fontWeight: "700" },
  postPillTextSel: { color: "#FFFFFF" },

  editRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  timeBtn: {
    backgroundColor: "#1E232C",
    borderRadius: 10,
    paddingVertical: 12,
    width: 66,
    alignItems: "center",
  },
  timeText: {
    color: "#E4E9F0",
    fontSize: 15,
    fontWeight: "700",
    fontVariant: ["tabular-nums"],
  },
  zoneBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  zoneBtnText: { fontSize: 15, fontWeight: "800", flexShrink: 1 },
  delBtn: { padding: 6 },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#2A303B",
    borderStyle: "dashed",
  },
  addText: { color: "#4C8DD6", fontSize: 15, fontWeight: "700" },

  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  backdropFill: { ...StyleSheet.absoluteFillObject },
  sheet: {
    backgroundColor: "#1A1E26",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  sheetTitle: {
    color: "#F2F5F9",
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 14,
  },
  zoneOpt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 12,
  },
  zoneSwatch: { width: 26, height: 26, borderRadius: 8 },
  zoneOptText: { color: "#E4E9F0", fontSize: 16, fontWeight: "600" },

  timeSheet: {
    backgroundColor: "#1A1E26",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 34,
  },
  timeInput: {
    backgroundColor: "#12151B",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#F2F5F9",
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    borderWidth: 1,
    borderColor: "#2A303B",
    letterSpacing: 2,
  },
  saveBtn: {
    backgroundColor: "#2F6FB5",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    marginTop: 16,
  },
  saveBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
});
