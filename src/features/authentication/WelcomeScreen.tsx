import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { APP_CONFIG } from "../../constants/theme";
import { useAppTheme } from "../../hooks/useAppTheme";
import { isSupabaseConfigured } from "../../services/supabase";
import { useAppStore } from "../../stores/app-store";

export function WelcomeScreen() {
  const { palette } = useAppTheme();
  const setRoute = useAppStore((s) => s.setRoute);
  const supabaseReady = isSupabaseConfigured();

  return (
    <ScreenContainer>
      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: palette.accentPrimary }]}>
          <Text style={styles.badgeText}>PRIVATE TWO-USER SPACE</Text>
        </View>
        <Text style={[styles.title, { color: palette.textPrimary }]}>
          {APP_CONFIG.name}
        </Text>
        <Text style={[styles.subtitle, { color: palette.textMuted }]}>
          Private nutrition, food diary, and daily activity tracking built for
          two invited members.
        </Text>
      </View>

      <Card>
        <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
          How HelixUs works
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          • Independent profiles, calorie targets, and personal logs.
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          • Mutual read-only visibility inside your two-person shared space.
        </Text>
        <Text style={[styles.body, { color: palette.textMuted }]}>
          • Transparent BMR and TDEE estimates with conservative safety floors.
        </Text>
      </Card>

      {!supabaseReady ? (
        <Card>
          <Text style={[styles.warningTitle, { color: palette.warning }]}>
            Supabase not configured
          </Text>
          <Text style={[styles.body, { color: palette.textMuted }]}>
            Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to
            .env to enable live authentication and shared-space sync. You can
            still preview Onboarding and Calorie Setup locally below.
          </Text>
        </Card>
      ) : null}

      <View style={styles.actions}>
        <PrimaryButton
          label={supabaseReady ? "Sign in or create account" : "Open Auth (requires .env)"}
          onPress={() => setRoute("auth")}
        />
        <PrimaryButton
          label="Preview Onboarding & Calorie Setup"
          variant="secondary"
          onPress={() => setRoute("onboarding")}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 10,
    paddingTop: 12,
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
    fontSize: 36,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: 16,
    lineHeight: 23,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    gap: 12,
    marginTop: 8,
  },
});
