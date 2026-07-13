import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { POSTS, ZONE_ORDER } from "@/src/data/schedule";
import {
  COLOR_PALETTE,
  defaultConfig,
  getConfig,
  resetConfig,
  saveConfig,
  type AppConfig,
} from "@/src/store/config";

const ZONE_CAPTION: Record<string, string> = {
  GARITA: "Garita",
  AZUL: "Azul",
  NARANJA: "Naranja + Amarillo (unificados)",
  VALLADO: "Vallado",
  COMIDA: "Comida",
  CENA: "Cena",
  ONDA: "Onda interior",
};

// Color de texto legible según el fondo (claro/oscuro).
function readableText(bg: string): string {
  const hex = bg.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#1A1A1A" : "#FFFFFF";
}

export default function Customize() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [cfg, setCfg] = useState<AppConfig>(defaultConfig());

  useEffect(() => {
    getConfig().then(setCfg);
  }, []);

  const persist = (next: AppConfig) => {
    setCfg(next);
    saveConfig(next);
  };

  const updatePostName = (post: string, val: string) => {
    persist({
      ...cfg,
      postNames: { ...cfg.postNames, [post]: val },
    });
  };

  const updateZoneLabel = (key: string, val: string) => {
    persist({
      ...cfg,
      zones: { ...cfg.zones, [key]: { ...cfg.zones[key], label: val } },
    });
  };

  const updateZoneColor = (key: string, bg: string) => {
    persist({
      ...cfg,
      zones: {
        ...cfg.zones,
        [key]: { ...cfg.zones[key], bg, fg: readableText(bg) },
      },
    });
  };

  const doReset = async () => {
    const d = await resetConfig();
    setCfg(d);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          testID="customize-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color="#E4E9F0" />
        </Pressable>
        <Text style={styles.hTitle}>Personalización</Text>
        <Pressable testID="reset-config" onPress={doReset} hitSlop={12}>
          <Text style={styles.reset}>Restablecer</Text>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{
            padding: 16,
            paddingBottom: insets.bottom + 60,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.section}>NOMBRES DE LOS PUESTOS</Text>
          <View style={styles.card}>
            {POSTS.map((p, i) => (
              <View key={p.id} style={[styles.field, i > 0 && styles.fieldBorder]}>
                <Text style={styles.fieldLabel}>Puesto {i + 1}</Text>
                <TextInput
                  testID={`post-name-${p.id}`}
                  style={styles.input}
                  value={cfg.postNames[p.id]}
                  onChangeText={(t) => updatePostName(p.id, t)}
                  placeholder="Nombre del puesto"
                  placeholderTextColor="#5A6472"
                />
              </View>
            ))}
          </View>

          <Text style={styles.section}>ZONAS: NOMBRE Y COLOR</Text>
          {ZONE_ORDER.map((key) => {
            const z = cfg.zones[key];
            return (
              <View key={key} style={styles.zoneCard}>
                <View style={styles.zoneTop}>
                  <View style={[styles.preview, { backgroundColor: z.bg }]}>
                    <Text
                      numberOfLines={1}
                      style={[styles.previewText, { color: z.fg }]}
                    >
                      {z.label || "—"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.caption}>{ZONE_CAPTION[key]}</Text>
                <TextInput
                  testID={`zone-name-${key}`}
                  style={styles.input}
                  value={z.label}
                  onChangeText={(t) => updateZoneLabel(key, t)}
                  placeholder="Nombre de la zona"
                  placeholderTextColor="#5A6472"
                />
                <View style={styles.palette}>
                  {COLOR_PALETTE.map((c) => {
                    const sel = c.toLowerCase() === z.bg.toLowerCase();
                    return (
                      <Pressable
                        key={c}
                        testID={`zone-color-${key}-${c}`}
                        onPress={() => updateZoneColor(key, c)}
                        style={[
                          styles.swatch,
                          { backgroundColor: c },
                          sel && styles.swatchSel,
                        ]}
                      >
                        {sel && (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={readableText(c)}
                          />
                        )}
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            );
          })}

          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#4C8DD6" />
            <Text style={styles.infoText}>
              Los cambios se guardan automáticamente. Para cambiar las zonas de
              cada tramo horario, usa "Editar horarios del cuadrante" en Ajustes.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  hTitle: { color: "#F2F5F9", fontSize: 19, fontWeight: "800" },
  reset: { color: "#EF5C4E", fontSize: 14, fontWeight: "700" },
  section: {
    color: "#8A93A2",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 22,
    marginBottom: 10,
  },
  card: { backgroundColor: "#1A1E26", borderRadius: 16, overflow: "hidden" },
  field: { padding: 14 },
  fieldBorder: { borderTopWidth: 1, borderTopColor: "#22272F" },
  fieldLabel: {
    color: "#8A93A2",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#12151B",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    color: "#F2F5F9",
    fontSize: 16,
    fontWeight: "600",
    borderWidth: 1,
    borderColor: "#2A303B",
  },
  zoneCard: {
    backgroundColor: "#1A1E26",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
  },
  zoneTop: { marginBottom: 10 },
  preview: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  previewText: { fontSize: 20, fontWeight: "900", letterSpacing: 0.5 },
  caption: {
    color: "#8A93A2",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 8,
  },
  palette: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 12,
  },
  swatch: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  swatchSel: { borderColor: "#FFFFFF" },
  infoCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#161C26",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#22303F",
    marginTop: 16,
  },
  infoText: { color: "#AEB8C6", fontSize: 13, lineHeight: 19, flex: 1 },
});
