import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { OptionChip } from "../../components/ui/OptionChip";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import type { ThemeMode } from "../../constants/theme";
import { useAppTheme } from "../../hooks/useAppTheme";
import { signOutCurrentUser } from "../../services/auth-service";
import { useAppStore } from "../../stores/app-store";
import { kcalToKj } from "../../utils/unit-converter";

export function WorkspaceHomePlaceholder() {
  const { palette } = useAppTheme();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const sharedSpace = useAppStore((s) => s.sharedSpace);
  const members = useAppStore((s) => s.members);
  const profile = useAppStore((s) => s.profile);
  const nutritionTarget = useAppStore((s) => s.nutritionTarget);
  const themeMode = useAppStore((s) => s.themeMode);
  const setThemeMode = useAppStore((s) => s.setThemeMode);
  const setRoute = useAppStore((s) => s.setRoute);
  const resetSession = useAppStore((s) => s.resetSession);

  async function handleSignOut() {
    await signOutCurrentUser();
    resetSession();
  }

  const targetDisplay =
    nutritionTarget && nutritionTarget.dailyCalorieTarget !== null
      ? profile?.preferredEnergyUnit === "kJ"
        ? `${kcalToKj(nutritionTarget.dailyCalorieTarget)} kJ / day`
        : `${nutritionTarget.dailyCalorieTarget} kcal / day`
      : "Neutral tracking (no calorie target)";

  return (
    <ScreenContainer>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>
        HelixUs
      </Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        Milestone 2 complete — Accounts, shared space, onboarding &amp; calorie
        setup.
      </Text>

      <Card>
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
          {profile?.displayName ?? "Member"}
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Mode: {sessionUser ? `Signed in (${sessionUser.email})` : "Local preview"}
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Daily target: {targetDisplay}
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          Shared space:{" "}
          {sharedSpace
            ? `${sharedSpace.name} (${members.length}/2 active)`
            : "Not linked"}
        </Text>
      </Card>

      <Card>
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
          Theme Preference
        </Text>
        <View style={styles.row}>
          {(["system", "dark", "light"] as ThemeMode[]).map((mode) => (
            <View key={mode} style={styles.flex}>
              <OptionChip
                label={mode}
                selected={themeMode === mode}
                onPress={() => setThemeMode(mode)}
              />
            </View>
          ))}
        </View>
      </Card>

      <PrimaryButton
        label="Edit Profile & Calorie Target"
        onPress={() => setRoute("onboarding")}
      />
      <PrimaryButton
        label={sessionUser ? "Sign out" : "Back to Welcome"}
        variant="secondary"
        onPress={handleSignOut}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 30,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: "row",
    gap: 8,
  },
  flex: {
    flex: 1,
  },
});
