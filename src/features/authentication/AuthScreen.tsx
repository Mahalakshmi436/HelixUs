import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { OptionChip } from "../../components/ui/OptionChip";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { TextField } from "../../components/ui/TextField";
import { useAppTheme } from "../../hooks/useAppTheme";
import {
  signInWithEmail,
  signUpWithEmail,
} from "../../services/auth-service";
import { fetchUserProfileAndTarget } from "../../services/profile-service";
import { fetchUserSharedSpace } from "../../services/shared-space-service";
import { isSupabaseConfigured } from "../../services/supabase";
import { useAppStore } from "../../stores/app-store";
import { authCredentialsSchema } from "../../utils/validation";

export function AuthScreen() {
  const { palette } = useAppTheme();
  const setRoute = useAppStore((s) => s.setRoute);
  const setSessionUser = useAppStore((s) => s.setSessionUser);
  const setSharedSpaceData = useAppStore((s) => s.setSharedSpaceData);
  const setProfile = useAppStore((s) => s.setProfile);
  const setGoalAndTarget = useAppStore((s) => s.setGoalAndTarget);

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const supabaseReady = isSupabaseConfigured();

  async function handleSubmit() {
    setError(null);
    setInfoMessage(null);

    const parsed = authCredentialsSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid credentials.");
      return;
    }

    if (!supabaseReady) {
      setError(
        "Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY to .env."
      );
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const result = await signUpWithEmail(
          parsed.data.email,
          parsed.data.password
        );
        if (result.needsEmailVerification || !result.user) {
          setInfoMessage(
            "Account created. Check your email to confirm your address, then sign in."
          );
          setMode("signin");
          return;
        }
        setSessionUser(result.user);
        setRoute("shared_space");
      } else {
        const user = await signInWithEmail(
          parsed.data.email,
          parsed.data.password
        );
        setSessionUser(user);
        const [{ space, members }, { profile, target }] = await Promise.all([
          fetchUserSharedSpace(user.id),
          fetchUserProfileAndTarget(user.id),
        ]);
        setSharedSpaceData(space, members);
        if (profile) {
          setProfile(profile);
        }
        if (target) {
          setGoalAndTarget(null, target);
        }
        if (!space) {
          setRoute("shared_space");
        } else if (profile && target) {
          setRoute("home");
        } else {
          setRoute("onboarding");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>
        {mode === "signin" ? "Sign in to HelixUs" : "Create your account"}
      </Text>

      <View style={styles.modeRow}>
        <View style={styles.flex}>
          <OptionChip
            label="Sign in"
            selected={mode === "signin"}
            onPress={() => {
              setMode("signin");
              setError(null);
            }}
          />
        </View>
        <View style={styles.flex}>
          <OptionChip
            label="Sign up"
            selected={mode === "signup"}
            onPress={() => {
              setMode("signup");
              setError(null);
            }}
          />
        </View>
      </View>

      <Card>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
        />

        {error ? (
          <Text style={[styles.errorText, { color: palette.error }]}>
            {error}
          </Text>
        ) : null}
        {infoMessage ? (
          <Text style={[styles.infoText, { color: palette.activityActive }]}>
            {infoMessage}
          </Text>
        ) : null}

        <PrimaryButton
          label={mode === "signin" ? "Sign in" : "Create account"}
          onPress={handleSubmit}
          loading={loading}
        />
      </Card>

      <PrimaryButton
        label="Back to Welcome"
        variant="secondary"
        onPress={() => setRoute("welcome")}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 26,
    fontWeight: "800",
  },
  modeRow: {
    flexDirection: "row",
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600",
  },
  infoText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
