import { useColorScheme } from "react-native";

import {
  DARK_PALETTE,
  LIGHT_PALETTE,
  type ThemePalette,
} from "../constants/theme";
import { useAppStore } from "../stores/app-store";

export function useAppTheme(): { palette: ThemePalette; isDark: boolean } {
  const systemScheme = useColorScheme();
  const themeMode = useAppStore((s) => s.themeMode);

  const isDark =
    themeMode === "dark" ||
    (themeMode === "system" && systemScheme !== "light");

  return {
    palette: isDark ? DARK_PALETTE : LIGHT_PALETTE,
    isDark,
  };
}
