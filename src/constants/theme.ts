export type ThemeMode = "system" | "dark" | "light";

export interface ThemePalette {
  background: string;
  card: string;
  textPrimary: string;
  textMuted: string;
  border: string;
  accentPrimary: string;
  accentSecondary: string;
  activityActive: string;
  activityInactive: string;
  error: string;
  warning: string;
}

export const DARK_PALETTE: ThemePalette = {
  background: "#101010",
  card: "#242424",
  textPrimary: "#FFFFFF",
  textMuted: "#A3A3A3",
  border: "#333333",
  accentPrimary: "#FFD600",
  accentSecondary: "#FF5722",
  activityActive: "#22C55E",
  activityInactive: "#303030",
  error: "#EF4444",
  warning: "#F59E0B",
};

export const LIGHT_PALETTE: ThemePalette = {
  background: "#F5F5F5",
  card: "#FFFFFF",
  textPrimary: "#101010",
  textMuted: "#525252",
  border: "#E5E5E5",
  accentPrimary: "#FFD600",
  accentSecondary: "#FF5722",
  activityActive: "#22C55E",
  activityInactive: "#E5E5E5",
  error: "#DC2626",
  warning: "#D97706",
};

export const APP_CONFIG = {
  name: "HelixUs",
  maxMembers: 2,
} as const;
