import { Platform } from "react-native";

// Actualiza el widget desde la app (p.ej. al abrirla). Seguro en cualquier
// plataforma: en web/iOS o en Expo Go no hace nada.
export async function updateWidget(): Promise<void> {
  if (Platform.OS !== "android") return;
  try {
    const React = require("react");
    const { requestWidgetUpdate } = require("react-native-android-widget");
    const { ShiftWidget } = require("./ShiftWidget");
    const { computeWidgetData } = require("./compute");
    const data = await computeWidgetData();
    requestWidgetUpdate({
      widgetName: "MiPuesto",
      renderWidget: () => React.createElement(ShiftWidget, data),
      widgetNotFound: () => {},
    });
  } catch {
    // El widget no está disponible (Expo Go / sin build nativo): se ignora.
  }
}
