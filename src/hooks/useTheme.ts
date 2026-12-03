import { useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";

export type ThemePreference = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "slot-puzzle:theme";

export function isThemePreference(value: unknown): value is ThemePreference {
  return value === "system" || value === "light" || value === "dark";
}

/**
 * The saved theme choice. "system" sets no attribute, so the CSS follows the OS;
 * "light" and "dark" set data-theme on <html> to force one.
 */
export function useTheme() {
  const [theme, setTheme] = useLocalStorage<ThemePreference>(
    THEME_STORAGE_KEY,
    "system",
    isThemePreference,
  );

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
  }, [theme]);

  return [theme, setTheme] as const;
}