import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme, useColorScheme } from "nativewind";
import { dark, light } from "./palette";

export type ThemePreference = "system" | "light" | "dark";

const KEY = "theme";

export async function loadThemePreference(): Promise<ThemePreference> {
  const saved = await AsyncStorage.getItem(KEY);
  return saved === "light" || saved === "dark" ? saved : "system";
}

export function saveThemePreference(preference: ThemePreference) {
  colorScheme.set(preference);
  return AsyncStorage.setItem(KEY, preference);
}

/** Kolory dla ikon i bibliotek, które nie obsługują className. */
export function useTheme() {
  const isDark = useColorScheme().colorScheme === "dark";
  return { isDark, colors: isDark ? dark : light };
}
