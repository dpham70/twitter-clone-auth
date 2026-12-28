"use client";

import {
  applyTheme,
  DARK_QUERY,
  parseTheme,
  THEME_STORAGE_KEY,
  type Theme,
} from "@/lib/theme";
import { useEffect, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

// Holds the choice for this visit when the browser blocks localStorage.
let unsavedTheme: Theme = "system";

function getTheme(): Theme {
  try {
    return parseTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return unsavedTheme;
  }
}

function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    unsavedTheme = theme;
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Fires when another tab changes the theme.
  window.addEventListener("storage", listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(
    subscribe,
    getTheme,
    () => "system",
  );
  return { theme, setTheme };
}

/** Keeps the page in step with the chosen theme and the device setting. */
export function ThemeSync() {
  useEffect(() => {
    const sync = () => applyTheme(getTheme());
    const deviceSetting = window.matchMedia(DARK_QUERY);

    sync();
    const unsubscribe = subscribe(sync);
    deviceSetting.addEventListener("change", sync);

    return () => {
      unsubscribe();
      deviceSetting.removeEventListener("change", sync);
    };
  }, []);

  return null;
}
