"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { ACCENT_HEX, ACCENT_SOFT } from "@/lib/utils";

/** Applies theme (light/dark/system) and accent color to <html>. */
export function useThemeEffect() {
  const theme = useStore((s) => s.settings.theme);
  const accent = useStore((s) => s.settings.accent);
  const fontScale = useStore((s) => s.settings.fontScale);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", ACCENT_HEX[accent]);
    root.style.setProperty("--accent-soft", ACCENT_SOFT[accent]);
  }, [accent]);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--font-scale",
      String(fontScale),
    );
  }, [fontScale]);
}
