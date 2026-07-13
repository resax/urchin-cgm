import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { POSTS, type Post } from "@/src/data/schedule";
import { getPost, setPost as savePost } from "@/src/store/prefs";
import { defaultConfig, getConfig, type AppConfig } from "@/src/store/config";

export default function Settings() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [post, setPostState] = useState<Post | null>(null);
  const [config, setConfig] = useState<AppConfig>(defaultConfig());

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      getPost().then((p) => alive && setPostState(p));
      getConfig().then((c) => alive && setConfig(c));
      return () => {
        alive = false;
      };
    }, []),
  );

  const choose = async (p: Post) => {
    setPostState(p);
    await savePost(p);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          testID="settings-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color="#E4E9F0" />
        </Pressable>
        <Text style={styles.hTitle}>Ajustes</Text>
        <View style={{ width: 26 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }}
      >
        <Text style={styles.section}>PUESTO DE ESTE MÓVIL</Text>
        <View style={styles.card}>
          {POSTS.map((p, i) => {
            const sel = p.id === post;
            return (
              <Pressable
                key={p.id}
                testID={`settings-post-${p.id}`}
                onPress={() => choose(p.id)}
                style={[styles.row, i > 0 && styles.rowBorder]}
              >
                <Text style={styles.rowText}>{config.postNames[p.id]}</Text>
                <Ionicons
                  name={sel ? "radio-button-on" : "radio-button-off"}
                  size={22}
                  color={sel ? "#4C8DD6" : "#5A6472"}
                />
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.section}>CALENDARIO</Text>
        <View style={styles.card}>
          <Pressable
            testID="open-holidays"
            onPress={() => router.push("/holidays")}
            style={styles.row}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="calendar" size={20} color="#F1C40F" />
              <Text style={styles.rowText}>Marcar días festivos</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#5A6472" />
          </Pressable>
        </View>

        <Text style={styles.section}>PERSONALIZACIÓN</Text>
        <View style={styles.card}>
          <Pressable
            testID="open-customize"
            onPress={() => router.push("/customize")}
            style={styles.row}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="color-palette" size={20} color="#16A085" />
              <Text style={styles.rowText}>Nombres y colores de zonas</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#5A6472" />
          </Pressable>
          <Pressable
            testID="open-editor"
            onPress={() => router.push("/editor")}
            style={[styles.row, styles.rowBorder]}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="create" size={20} color="#E67E22" />
              <Text style={styles.rowText}>Editar horarios del cuadrante</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#5A6472" />
          </Pressable>
        </View>

        <Text style={styles.section}>COPIA / TRASPASO</Text>
        <View style={styles.card}>
          <Pressable
            testID="open-transfer"
            onPress={() => router.push("/transfer")}
            style={styles.row}
          >
            <View style={styles.rowLeft}>
              <Ionicons name="swap-horizontal" size={20} color="#4C8DD6" />
              <Text style={styles.rowText}>Copiar ajustes a otro móvil</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#5A6472" />
          </Pressable>
        </View>

        <Text style={styles.section}>WIDGET EN PANTALLA DE INICIO</Text>
        <View style={styles.infoCard}>
          <Ionicons name="information-circle" size={22} color="#4C8DD6" />
          <Text style={styles.infoText}>
            El widget de Android ya está preparado. Solo funcionará después de
            instalar la app generando la APK (botón de publicar); NO aparece en
            la vista previa ni en Expo Go.{"\n\n"}
            Para añadirlo: mantén pulsado un hueco vacío de la pantalla de inicio
            → "Widgets" → busca "Mi Puesto" y arrástralo. Mostrará el color, la
            zona y el horario según tu puesto, y se actualiza solo (cada ~30 min
            y al abrir la app).
          </Text>
        </View>

        <Text testID="author-credit" style={styles.credit}>
          Autor de la App: Carlos Alonso Banegas
        </Text>
      </ScrollView>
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
  section: {
    color: "#8A93A2",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 22,
    marginBottom: 10,
  },
  card: { backgroundColor: "#1A1E26", borderRadius: 16, overflow: "hidden" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: "#22272F" },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  rowText: { color: "#E4E9F0", fontSize: 16, fontWeight: "600" },
  infoCard: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#161C26",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#22303F",
  },
  infoText: { color: "#AEB8C6", fontSize: 13, lineHeight: 19, flex: 1 },
  credit: {
    color: "#5A6472",
    fontSize: 12,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 28,
  },
});
