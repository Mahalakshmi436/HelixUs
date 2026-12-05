import { useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { TextField } from "../../components/ui/TextField";
import { useAppTheme } from "../../hooks/useAppTheme";
import {
  saveGoalAndTarget,
  saveUserProfile,
} from "../../services/profile-service";
import { isSupabaseConfigured } from "../../services/supabase";
import { useAppStore } from "../../stores/app-store";
import type { NutritionTarget } from "../../types/app";
import {
  calculateCalorieGoalPlan,
  calculateMifflinStJeorBmr,
  calculateTdee,
} from "../../utils/calorie-calculator";
import { deriveAgeYears, kcalToKj } from "../../utils/unit-converter";

export function CalorieSetupScreen() {
  const { palette } = useAppTheme();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const profile = useAppStore((s) => s.profile);
  const goalPlan = useAppStore((s) => s.goalPlan);
  const setGoalAndTarget = useAppStore((s) => s.setGoalAndTarget);
  const setRoute = useAppStore((s) => s.setRoute);

  const [manualTargetText, setManualTargetText] = useState("2000");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const plan = useMemo(() => {
    if (!profile || !goalPlan) {
      return null;
    }

    const ageYears = deriveAgeYears(profile.dateOfBirth);
    const bmrKcal = calculateMifflinStJeorBmr({
      weightKg: profile.currentWeightKg,
      heightCm: profile.heightCm,
      ageYears,
      sexForBmr: profile.sexForBmr,
    });
    const tdeeKcal =
      bmrKcal !== null ? calculateTdee(bmrKcal, profile.activityLevel) : null;

    return calculateCalorieGoalPlan({
      ageYears,
      sexForBmr: profile.sexForBmr,
      bmrKcal,
      tdeeKcal,
      goalType: goalPlan.goalType,
      currentWeightKg: profile.currentWeightKg,
      targetWeightKg: goalPlan.targetWeightKg,
      timelineDays: goalPlan.timelineDays,
      manualCalorieTargetKcal: Number(manualTargetText) || 2000,
    });
  }, [profile, goalPlan, manualTargetText]);

  if (!profile || !goalPlan || !plan) {
    return (
      <ScreenContainer>
        <Text style={[styles.heading, { color: palette.textPrimary }]}>
          Calorie Setup
        </Text>
        <PrimaryButton
          label="Complete Onboarding First"
          onPress={() => setRoute("onboarding")}
        />
      </ScreenContainer>
    );
  }

  const formatEnergy = (kcal: number) =>
    profile.preferredEnergyUnit === "kJ"
      ? `${kcalToKj(kcal)} kJ`
      : `${kcal} kcal`;

  async function handleSave() {
    if (!profile || !goalPlan || !plan) {
      return;
    }
    setError(null);
    setSaving(true);

    const target: NutritionTarget = {
      userId: profile.id,
      bmrKcal: plan.bmrKcal,
      tdeeKcal: plan.tdeeKcal,
      dailyCalorieTarget: plan.dailyCalorieTarget,
      proteinG: null,
      carbsG: null,
      fatG: null,
      calculationMethod: plan.calculationMethod,
      calculationInputs: {
        weightKg: profile.currentWeightKg,
        heightCm: profile.heightCm,
        dateOfBirth: profile.dateOfBirth,
        sexForBmr: profile.sexForBmr,
        activityLevel: profile.activityLevel,
        goalType: goalPlan.goalType,
      },
    };

    try {
      if (sessionUser && isSupabaseConfigured()) {
        await saveUserProfile(profile);
        await saveGoalAndTarget(goalPlan, target, profile.dateOfBirth);
      }
      setGoalAndTarget(goalPlan, target);
      setRoute("home");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to save calorie target."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScreenContainer>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>
        Calorie & Goal Estimate
      </Text>

      {profile.sexForBmr === "prefer_manual" && !plan.isUnder18Restricted ? (
        <Card>
          <TextField
            label="Manual daily calorie target (kcal)"
            value={manualTargetText}
            onChangeText={setManualTargetText}
            keyboardType="number-pad"
            hint={`Minimum safety floor: ${plan.safetyFloorKcal} kcal/day.`}
          />
        </Card>
      ) : null}

      <Card>
        <View style={styles.metricRow}>
          <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
            Estimated BMR
          </Text>
          <Text style={[styles.metricValue, { color: palette.textPrimary }]}>
            {plan.bmrKcal !== null
              ? formatEnergy(plan.bmrKcal)
              : plan.isUnder18Restricted
                ? "Disabled (under 18)"
                : "Manual mode"}
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
            Estimated TDEE (Maintenance)
          </Text>
          <Text style={[styles.metricValue, { color: palette.textPrimary }]}>
            {plan.tdeeKcal !== null
              ? formatEnergy(plan.tdeeKcal)
              : plan.isUnder18Restricted
                ? "Disabled (under 18)"
                : "Manual mode"}
          </Text>
        </View>
        <View style={styles.metricRow}>
          <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
            Recommended Daily Target
          </Text>
          <Text
            style={[
              styles.targetValue,
              { color: palette.accentSecondary },
            ]}
          >
            {plan.dailyCalorieTarget !== null
              ? formatEnergy(plan.dailyCalorieTarget)
              : "Neutral tracking"}
          </Text>
        </View>
        {plan.estimatedWeeklyChangeKg !== 0 ? (
          <View style={styles.metricRow}>
            <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
              Estimated Weekly Rate
            </Text>
            <Text style={[styles.metricValue, { color: palette.textPrimary }]}>
              {plan.estimatedWeeklyChangeKg > 0 ? "+" : ""}
              {plan.estimatedWeeklyChangeKg} kg / week
            </Text>
          </View>
        ) : null}
      </Card>

      {plan.warnings.length > 0 ? (
        <Card>
          <Text style={[styles.warningTitle, { color: palette.warning }]}>
            Safety Guardrails Applied
          </Text>
          {plan.warnings.map((w) => (
            <Text key={w} style={[styles.body, { color: palette.textPrimary }]}>
              • {w}
            </Text>
          ))}
        </Card>
      ) : null}

      <Card>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Assumptions & Wellness Notice
        </Text>
        {plan.assumptions.map((a) => (
          <Text key={a} style={[styles.body, { color: palette.textMuted }]}>
            • {a}
          </Text>
        ))}
        <Text style={[styles.body, { color: palette.textMuted }]}>
          HelixUs is a personal wellness tracker, not a medical device.
        </Text>
      </Card>

      {error ? (
        <Text style={[styles.errorText, { color: palette.error }]}>{error}</Text>
      ) : null}

      <PrimaryButton
        label={
          sessionUser && isSupabaseConfigured()
            ? "Save Profile & Target"
            : "Continue (Local Preview)"
        }
        onPress={handleSave}
        loading={saving}
      />
      <PrimaryButton
        label="Edit Onboarding Inputs"
        variant="secondary"
        onPress={() => setRoute("onboarding")}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heading: {
    fontSize: 26,
    fontWeight: "800",
  },
  metricRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  metricLabel: {
    fontSize: 14,
  },
  metricValue: {
    fontSize: 16,
    fontWeight: "700",
  },
  targetValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  warningTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
  },
  errorText: {
    fontSize: 13,
    fontWeight: "600",
  },
});
