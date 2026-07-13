// Punto de entrada. Mantiene expo-router y registra el widget de Android.
import "expo-router/entry";
import { Platform } from "react-native";

if (Platform.OS === "android") {
  try {
    const { registerWidgetTaskHandler } = require("react-native-android-widget");
    const { widgetTaskHandler } = require("./src/widget/task-handler");
    registerWidgetTaskHandler(widgetTaskHandler);
  } catch {
    // Sin build nativo (Expo Go): el widget no está disponible, se ignora.
  }
}
