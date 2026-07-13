import React from "react";
import type { WidgetTaskHandlerProps } from "react-native-android-widget";

import { computeWidgetData } from "./compute";
import { ShiftWidget } from "./ShiftWidget";

// Se ejecuta en segundo plano cuando Android añade/actualiza el widget.
export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const data = await computeWidgetData();
  switch (props.widgetAction) {
    case "WIDGET_ADDED":
    case "WIDGET_UPDATE":
    case "WIDGET_RESIZED":
    case "WIDGET_CLICK":
      props.renderWidget(<ShiftWidget {...data} />);
      break;
    default:
      break;
  }
}
