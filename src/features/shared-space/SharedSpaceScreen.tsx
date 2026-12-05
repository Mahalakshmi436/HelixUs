import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { OptionChip } from "../../components/ui/OptionChip";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { TextField } from "../../components/ui/TextField";
import { useAppTheme } from "../../hooks/useAppTheme";
import { signOutCurrentUser } from "../../services/auth-service";
import {
  createPrivateSharedSpace,
  fetchUserSharedSpace,
  joinPrivateSharedSpace,
} from "../../services/shared-space-service";
import { useAppStore } from "../../stores/app-store";
import { createSpaceSchema, joinSpaceSchema } from "../../utils/validation";

export function SharedSpaceScreen() {
  const { palette } = useAppTheme();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const sharedSpace = useAppStore((s) => s.sharedSpace);
  const members = useAppStore((s) => s.members);
  const setRoute = useAppStore((s) => s.setRoute);
  const setSharedSpaceData = useAppStore((s) => s.setSharedSpaceData);
  const resetSession = useAppStore((s) => s.resetSession);

  const [tab, setTab] = useState<"create" | "join">("create");
  const [spaceName, setSpaceName] = useState("Our Space");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreateSpace() {
    if (!sessionUser) {
      setError("Sign in first to create a shared space.");
      return;
    }
    setError(null);
    const parsed = createSpaceSchema.safeParse({ name: spaceName });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid space name.");
      return;
    }

    setLoading(true);
    try {
      await createPrivateSharedSpace(parsed.data.name, sessionUser.id);
      const refreshed = await fetchUserSharedSpace(sessionUser.id);
      setSharedSpaceData(refreshed.space, refreshed.members);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create shared space."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleJoinSpace() {
    if (!sessionUser) {
      setError("Sign in first to join a shared space.");
      return;
    }
    setError(null);
    const parsed = joinSpaceSchema.safeParse({ inviteCode });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid invite code.");
      return;
    }

    setLoading(true);
    try {
      await joinPrivateSharedSpace(parsed.data.inviteCode);
      const refreshed = await fetchUserSharedSpace(sessionUser.id);
      setSharedSpaceData(refreshed.space, refreshed.members);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not join shared space."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await signOutCurrentUser();
    resetSession();
  }

  return (
    <ScreenContainer>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>
        Private Shared Space
      </Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        HelixUs connects two invited members. Both members can view each
        other&apos;s agreed profile, food diary, and progress, while only you
        can edit your own records.
      </Text>

      {sharedSpace ? (
        <Card>
          <Text style={[styles.cardTitle, { color: palette.textPrimary }]}>
            {sharedSpace.name}
          </Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            Invite code (share privately with your partner):
          </Text>
          <Text style={[styles.code, { color: palette.accentPrimary }]}>
            {sharedSpace.inviteCode}
          </Text>
          <Text style={[styles.meta, { color: palette.textMuted }]}>
            Active members: {members.length} / 2
          </Text>
          {members.map((m) => (
            <Text
              key={m.id}
              style={[styles.memberRow, { color: palette.textPrimary }]}
            >
              • {m.displayName} ({m.role})
            </Text>
          ))}
          <PrimaryButton
            label="Continue to Personal Onboarding"
            onPress={() => setRoute("onboarding")}
          />
        </Card>
      ) : (
        <>
          <View style={styles.tabRow}>
            <View style={styles.flex}>
              <OptionChip
                label="Create space"
                selected={tab === "create"}
                onPress={() => {
                  setTab("create");
                  setError(null);
                }}
              />
            </View>
            <View style={styles.flex}>
              <OptionChip
                label="Join with code"
                selected={tab === "join"}
                onPress={() => {
                  setTab("join");
                  setError(null);
                }}
              />
            </View>
          </View>

          <Card>
            {tab === "create" ? (
              <>
                <TextField
                  label="Shared space name"
                  value={spaceName}
                  onChangeText={setSpaceName}
                  placeholder="Our Space"
                />
                <PrimaryButton
                  label="Create private space"
                  onPress={handleCreateSpace}
                  loading={loading}
                />
              </>
            ) : (
              <>
                <TextField
                  label="Invite code"
                  value={inviteCode}
                  onChangeText={setInviteCode}
                  placeholder="HLX-XXXXXX"
                  autoCapitalize="characters"
                />
                <PrimaryButton
                  label="Join shared space"
                  onPress={handleJoinSpace}
                  loading={loading}
                />
              </>
            )}

            {error ? (
              <Text style={[styles.errorText, { color: palette.error }]}>
                {error}
              </Text>
            ) : null}
          </Card>
        </>
      )}

      <PrimaryButton
        label="Sign out"
        variant="secondary"
        onPress={handleSignOut}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 26,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  tabRow: {
    flexDirection: "row",
    gap: 10,
  },
  flex: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  meta: {
    fontSize: 13,
  },
  code: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  memberRow: {
    fontSize: 14,
    fontWeight: "600",
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
