import { StyleSheet, Text, View, useColorScheme } from "react-native";

import {
  APP_CONFIG,
  DARK_PALETTE,
  LIGHT_PALETTE,
} from "../constants/theme";

export function FoundationScreen() {
  const colorScheme = useColorScheme();
  const palette = colorScheme === "light" ? LIGHT_PALETTE : DARK_PALETTE;

  return (
    <View style={[styles.container, { backgroundColor: palette.background }]}>
      <View
        style={[
          styles.card,
          {
            backgroundColor: palette.card,
            borderColor: palette.border,
          },
        ]}
      >
        <View
          style={[
            styles.badge,
            { backgroundColor: palette.accentPrimary },
          ]}
        >
          <Text style={styles.badgeText}>PRIVATE TWO-USER SPACE</Text>
        </View>

        <Text style={[styles.title, { color: palette.textPrimary }]}>
          {APP_CONFIG.name}
        </Text>

        <Text style={[styles.subtitle, { color: palette.textMuted }]}>
          Private nutrition, food diary, and activity tracking for two invited
          members.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 20,
    borderWidth: 1,
    padding: 24,
    gap: 12,
  },
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: {
    color: "#101010",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
});
