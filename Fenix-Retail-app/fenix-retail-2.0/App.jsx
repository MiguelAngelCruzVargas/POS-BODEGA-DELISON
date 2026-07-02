import "react-native-gesture-handler";
import { View, ActivityIndicator, Platform, LogBox } from "react-native";
import React from "react";
import "./global.css";

import AppScreens from "./navigation/AppScreens";

// Silenciar advertencias específicas de RN Web de terceros (no corregibles desde nuestro código)
if (Platform.OS === "web") {
  LogBox.ignoreLogs([
    "props.pointerEvents is deprecated",
    "TouchableWithoutFeedback is deprecated",
    "@supabase/gotrue-js: Navigator LockManager returned a null lock",
    "LockManager returned a null lock",
  ]);
  const originalWarn = console.warn;
  console.warn = (...args) => {
    try {
      const msg = typeof args[0] === "string" ? args[0] : "";
      if (
        msg.includes("props.pointerEvents is deprecated") ||
        msg.includes("TouchableWithoutFeedback is deprecated") ||
        msg.includes(
          "@supabase/gotrue-js: Navigator LockManager returned a null lock",
        ) ||
        msg.includes("LockManager returned a null lock")
      ) {
        return;
      }
    } catch {}
    originalWarn(...args);
  };
}

export default AppScreens;
