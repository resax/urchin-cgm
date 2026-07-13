import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { exportConfig, importConfig } from "@/src/store/transfer";

export default function Transfer() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [code, setCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [importText, setImportText] = useState("");
  const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");

  const generate = async () => {
    const c = await exportConfig();
    setCode(c);
    setCopied(false);
  };

  const copy = async () => {
    if (!code) return;
    await Clipboard.setStringAsync(code);
    setCopied(true);
  };

  const share = async () => {
    if (!code) return;
    try {
      await Share.share({ message: code });
    } catch {
      // cancelado por el usuario
    }
  };

  const doImport = async () => {
    const ok = await importConfig(importText);
    setStatus(ok ? "ok" : "error");
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <Pressable
          testID="transfer-back"
          onPress={() => router.back()}
          hitSlop={12}
          style={styles.back}
        >
          <Ionicons name="chevron-back" size={26} color="#E4E9F0" />
        </Pressable>
        <Text style={styles.hTitle}>Copiar a otro móvil</Text>
        <View style={{ width: 26 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 60 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.infoCard}>
            <Ionicons name="information-circle" size={20} color="#4C8DD6" />
            <Text style={styles.infoText}>
              Copia tus zonas, colores, horarios y festivos a otro móvil. En este
              móvil genera el código y compártelo; en el otro, pégalo e importa.
            </Text>
          </View>

          <Text style={styles.section}>EXPORTAR (ESTE MÓVIL)</Text>
          <View style={styles.card}>
            <Pressable
              testID="generate-code"
              onPress={generate}
              style={styles.primaryBtn}
            >
              <Ionicons name="qr-code" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Generar código</Text>
            </Pressable>

            {code !== "" && (
              <>
                <View style={styles.codeBox}>
                  <Text
                    testID="export-code"
                    selectable
                    style={styles.codeText}
                  >
                    {code}
                  </Text>
                </View>
                <View style={styles.rowBtns}>
                  <Pressable
                    testID="copy-code"
                    onPress={copy}
                    style={[styles.secondaryBtn, { flex: 1 }]}
                  >
                    <Ionicons
                      name={copied ? "checkmark" : "copy-outline"}
                      size={17}
                      color="#E4E9F0"
                    />
                    <Text style={styles.secondaryBtnText}>
                      {copied ? "Copiado" : "Copiar"}
                    </Text>
                  </Pressable>
                  <Pressable
                    testID="share-code"
                    onPress={share}
                    style={[styles.secondaryBtn, { flex: 1 }]}
                  >
                    <Ionicons name="share-social" size={17} color="#E4E9F0" />
                    <Text style={styles.secondaryBtnText}>Compartir</Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>

          <Text style={styles.section}>IMPORTAR (OTRO MÓVIL)</Text>
          <View style={styles.card}>
            <TextInput
              testID="import-input"
              style={styles.input}
              value={importText}
              onChangeText={(t) => {
                setImportText(t);
                setStatus("idle");
              }}
              placeholder="Pega aquí el código que empieza por VIGIA1:"
              placeholderTextColor="#5A6472"
              multiline
            />
            <Pressable
              testID="import-btn"
              onPress={doImport}
              style={[styles.primaryBtn, { marginTop: 12 }]}
            >
              <Ionicons name="download" size={18} color="#FFFFFF" />
              <Text style={styles.primaryBtnText}>Importar</Text>
            </Pressable>

            {status === "ok" && (
              <View style={[styles.statusBox, styles.statusOk]}>
                <Ionicons name="checkmark-circle" size={18} color="#27AE60" />
                <Text style={styles.statusText}>
                  Configuración importada. Cierra y abre la app para verla.
                </Text>
              </View>
            )}
            {status === "error" && (
              <View style={[styles.statusBox, styles.statusErr]}>
                <Ionicons name="alert-circle" size={18} color="#EF5C4E" />
                <Text style={styles.statusText}>
                  El código no es válido. Cópialo completo e inténtalo de nuevo.
                </Text>
              </View>
            )}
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
    paddingBottom: 10,
  },
  back: { padding: 2 },
  hTitle: { color: "#F2F5F9", fontSize: 19, fontWeight: "800" },
  section: {
    color: "#8A93A2",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.8,
    marginTop: 22,
    marginBottom: 10,
  },
  card: { backgroundColor: "#1A1E26", borderRadius: 16, padding: 14 },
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
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#2F6FB5",
    borderRadius: 12,
    paddingVertical: 14,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  codeBox: {
    backgroundColor: "#12151B",
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#2A303B",
    maxHeight: 140,
  },
  codeText: { color: "#8FB4DE", fontSize: 12, fontFamily: Platform.OS === "ios" ? "Courier" : "monospace" },
  rowBtns: { flexDirection: "row", gap: 10, marginTop: 12 },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#242A34",
    borderRadius: 12,
    paddingVertical: 13,
  },
  secondaryBtnText: { color: "#E4E9F0", fontSize: 15, fontWeight: "700" },
  input: {
    backgroundColor: "#12151B",
    borderRadius: 10,
    padding: 12,
    color: "#F2F5F9",
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#2A303B",
    minHeight: 90,
    textAlignVertical: "top",
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 10,
    padding: 12,
    marginTop: 12,
  },
  statusOk: { backgroundColor: "#15251C" },
  statusErr: { backgroundColor: "#2A1715" },
  statusText: { color: "#D6DEE8", fontSize: 13, flex: 1, lineHeight: 18 },
});
