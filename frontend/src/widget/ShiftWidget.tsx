import React from "react";
import { FlexWidget, TextWidget } from "react-native-android-widget";

import type { WidgetData } from "./compute";

// Widget de pantalla de inicio: fondo del color de la zona, con el puesto,
// la zona actual y el horario de esa zona.
export function ShiftWidget({ bg, fg, zone, time, postLabel, next }: WidgetData) {
  return (
    <FlexWidget
      clickAction="OPEN_APP"
      style={{
        height: "match_parent",
        width: "match_parent",
        backgroundColor: bg,
        borderRadius: 20,
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 10,
      }}
    >
      <TextWidget
        text={postLabel.toUpperCase()}
        style={{ fontSize: 11, color: fg, fontWeight: "bold" }}
      />
      <TextWidget
        text={zone}
        style={{
          fontSize: 26,
          color: fg,
          fontWeight: "bold",
          marginTop: 4,
        }}
      />
      <TextWidget
        text={time}
        style={{ fontSize: 15, color: fg, marginTop: 4 }}
      />
      {next !== "" ? (
        <TextWidget
          text={next}
          style={{ fontSize: 12, color: fg, marginTop: 6 }}
        />
      ) : (
        <TextWidget text="" style={{ fontSize: 1, color: fg }} />
      )}
    </FlexWidget>
  );
}
