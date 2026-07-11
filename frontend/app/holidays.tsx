import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getHolidays, setHolidays as saveHolidays } from "@/src/store/prefs";

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];
const WEEK = ["L", "M", "X", "J", "V", "S", "D"];

function key(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export default function Holidays() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const today = new Date();

  const [cursor, setCursor] = useState({
    y: today.getFullYear(),
    m: today.getMonth(),
  });
  const [days, setDays] = useState<string[]>([]);

  useEffect(() => {
    getHolidays().then(setDays);
  }, []);

  const toggle = async (d: number) => {
    const k = key(cursor.y, cursor.m, d);
    const next = days.includes(k) ? days.filter((x) => x !== k) : [...days, k];
    setDays(next);
    await saveHolidays(next);
  };

  const move = (delta: number) => {
    let m = cursor.m + delta;
    let y = cursor.y;
    if (m < 0) {
      m = 11;
      y--;
    } else if (m > 11) {
      m = 0;
      y++;
    }
    setCursor({ y, m });
  };

  const firstDay = new Date(cursor.y, cursor.m, 1).getDay(); // 0=Dom
  const offset = (firstDay + 6) % 7; // Lunes primero
  const daysInMonth = new Date(cursor.y, cursor.m + 1, 0).getDate();

  const cells: (number | null)[] = [];
  for (let i = 0; i < offset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          testID="holidays-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color="#E4E9F0" />
        </Pressable>
        <Text style={styles.hTitle}>Días festivos</Text>
        <View style={{ width: 26 }} />
      </View>

      <View style={{ padding: 16 }}>
        <View style={styles.monthNav}>
          <Pressable
            testID="prev-month"
            onPress={() => move(-1)}
            hitSlop={12}
            style={styles.navBtn}
          >
            <Ionicons name="chevron-back" size={22} color="#C7CFDA" />
          </Pressable>
          <Text testID="month-label" style={styles.monthText}>
            {MONTHS[cursor.m]} {cursor.y}
          </Text>
          <Pressable
            testID="next-month"
            onPress={() => move(1)}
            hitSlop={12}
            style={styles.navBtn}
          >
            <Ionicons name="chevron-forward" size={22} color="#C7CFDA" />
          </Pressable>
        </View>

        <View style={styles.weekRow}>
          {WEEK.map((w, i) => (
            <Text key={i} style={styles.weekText}>
              {w}
            </Text>
          ))}
        </View>

        <View style={styles.grid}>
          {cells.map((d, i) => {
            if (d === null) return <View key={i} style={styles.cell} />;
            const k = key(cursor.y, cursor.m, d);
            const marked = days.includes(k);
            const isToday =
              cursor.y === today.getFullYear() &&
              cursor.m === today.getMonth() &&
              d === today.getDate();
            return (
              <Pressable
                key={i}
                testID={`day-${d}`}
                onPress={() => toggle(d)}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.dayInner,
                    marked && styles.dayMarked,
                    isToday && !marked && styles.dayToday,
                  ]}
                >
                  <Text style={[styles.dayText, marked && styles.dayTextMarked]}>
                    {d}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <View style={styles.legendDot} />
          <Text style={styles.legendText}>
            Toca un día para marcarlo o quitarlo como festivo
          </Text>
        </View>
      </View>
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
    paddingBottom: 12,
  },
  back: { padding: 2 },
  hTitle: { color: "#F2F5F9", fontSize: 20, fontWeight: "800" },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  navBtn: {
    backgroundColor: "#1E232C",
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  monthText: { color: "#F2F5F9", fontSize: 18, fontWeight: "800" },
  weekRow: { flexDirection: "row", marginBottom: 8 },
  weekText: {
    flex: 1,
    textAlign: "center",
    color: "#8A93A2",
    fontSize: 13,
    fontWeight: "700",
  },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  cell: {
    width: `${100 / 7}%`,
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 3,
  },
  dayInner: {
    width: "100%",
    height: "100%",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A1E26",
  },
  dayMarked: { backgroundColor: "#F1C40F" },
  dayToday: { borderWidth: 1.5, borderColor: "#4C8DD6" },
  dayText: { color: "#C7CFDA", fontSize: 16, fontWeight: "700" },
  dayTextMarked: { color: "#1A1A1A", fontWeight: "900" },
  legend: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 24,
  },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 4,
    backgroundColor: "#F1C40F",
  },
  legendText: { color: "#8A93A2", fontSize: 13, flex: 1 },
});
