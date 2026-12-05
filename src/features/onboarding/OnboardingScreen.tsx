import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Card } from "../../components/ui/Card";
import { OptionChip } from "../../components/ui/OptionChip";
import { PrimaryButton } from "../../components/ui/PrimaryButton";
import { ScreenContainer } from "../../components/ui/ScreenContainer";
import { TextField } from "../../components/ui/TextField";
import { useAppTheme } from "../../hooks/useAppTheme";
import { useAppStore } from "../../stores/app-store";
import type {
  ActivityLevel,
  EnergyUnit,
  GoalType,
  HeightUnit,
  SexForBmr,
  UserProfile,
  WeightUnit,
} from "../../types/app";
import { ACTIVITY_FACTORS } from "../../utils/calorie-calculator";
import {
  cmToFtIn,
  deriveAgeYears,
  ftInToCm,
  kgToLb,
  lbToKg,
} from "../../utils/unit-converter";
import { onboardingProfileSchema } from "../../utils/validation";

const GOAL_OPTIONS: { value: GoalType; label: string }[] = [
  { value: "lose_weight", label: "Lose weight" },
  { value: "maintain_weight", label: "Maintain weight" },
  { value: "gain_weight", label: "Gain weight" },
  { value: "build_muscle", label: "Build muscle" },
  { value: "improve_nutrition", label: "Improve nutrition" },
  { value: "general_wellness", label: "General wellness" },
];

export function OnboardingScreen() {
  const { palette } = useAppTheme();
  const sessionUser = useAppStore((s) => s.sessionUser);
  const existingProfile = useAppStore((s) => s.profile);
  const existingGoal = useAppStore((s) => s.goalPlan);
  const setProfile = useAppStore((s) => s.setProfile);
  const setGoalAndTarget = useAppStore((s) => s.setGoalAndTarget);
  const setRoute = useAppStore((s) => s.setRoute);

  const [displayName, setDisplayName] = useState(
    existingProfile?.displayName ?? ""
  );
  const [dateOfBirth, setDateOfBirth] = useState(
    existingProfile?.dateOfBirth ?? "1998-06-15"
  );
  const [sexForBmr, setSexForBmr] = useState<SexForBmr | null>(
    existingProfile?.sexForBmr ?? null
  );

  const [weightUnit, setWeightUnit] = useState<WeightUnit>(
    existingProfile?.preferredWeightUnit ?? "kg"
  );
  const [heightUnit, setHeightUnit] = useState<HeightUnit>(
    existingProfile?.preferredHeightUnit ?? "cm"
  );
  const [energyUnit, setEnergyUnit] = useState<EnergyUnit>(
    existingProfile?.preferredEnergyUnit ?? "kcal"
  );

  const initialHeightCm = existingProfile?.heightCm ?? 170;
  const initialFtIn = cmToFtIn(initialHeightCm);
  const [heightCmText, setHeightCmText] = useState(String(initialHeightCm));
  const [heightFeetText, setHeightFeetText] = useState(
    String(initialFtIn.feet)
  );
  const [heightInchesText, setHeightInchesText] = useState(
    String(initialFtIn.inches)
  );

  const initialWeightKg = existingProfile?.currentWeightKg ?? 68;
  const [weightText, setWeightText] = useState(
    weightUnit === "kg"
      ? String(initialWeightKg)
      : String(kgToLb(initialWeightKg))
  );

  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(
    existingProfile?.activityLevel ?? "moderate"
  );
  const [goalType, setGoalType] = useState<GoalType>(
    existingGoal?.goalType ?? "maintain_weight"
  );
  const [targetWeightText, setTargetWeightText] = useState(
    existingGoal?.targetWeightKg
      ? String(
          weightUnit === "kg"
            ? existingGoal.targetWeightKg
            : kgToLb(existingGoal.targetWeightKg)
        )
      : ""
  );
  const [timelineDaysText, setTimelineDaysText] = useState(
    existingGoal?.timelineDays ? String(existingGoal.timelineDays) : "90"
  );

  const [error, setError] = useState<string | null>(null);

  function handleWeightUnitChange(nextUnit: WeightUnit) {
    if (nextUnit === weightUnit) {
      return;
    }
    const current = Number(weightText);
    if (!Number.isNaN(current) && current > 0) {
      setWeightText(
        String(nextUnit === "lb" ? kgToLb(current) : lbToKg(current))
      );
    }
    const target = Number(targetWeightText);
    if (targetWeightText.trim() && !Number.isNaN(target) && target > 0) {
      setTargetWeightText(
        String(nextUnit === "lb" ? kgToLb(target) : lbToKg(target))
      );
    }
    setWeightUnit(nextUnit);
  }

  function handleHeightUnitChange(nextUnit: HeightUnit) {
    if (nextUnit === heightUnit) {
      return;
    }
    if (nextUnit === "ft_in") {
      const cm = Number(heightCmText);
      if (!Number.isNaN(cm) && cm > 0) {
        const converted = cmToFtIn(cm);
        setHeightFeetText(String(converted.feet));
        setHeightInchesText(String(converted.inches));
      }
    } else {
      const ft = Number(heightFeetText);
      const inch = Number(heightInchesText);
      if (!Number.isNaN(ft) && !Number.isNaN(inch)) {
        setHeightCmText(String(ftInToCm(ft, inch)));
      }
    }
    setHeightUnit(nextUnit);
  }

  function handleContinue() {
    setError(null);

    if (!sexForBmr) {
      setError(
        "Please select a BMR equation option or choose manual calorie entry."
      );
      return;
    }

    let ageYears: number;
    try {
      ageYears = deriveAgeYears(dateOfBirth);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid date of birth."
      );
      return;
    }

    if (ageYears < 18 && goalType === "lose_weight") {
      setError(
        "Weight-loss goals are disabled for users under 18. Choose a neutral goal such as General wellness or Improve nutrition."
      );
      return;
    }

    const heightCm =
      heightUnit === "cm"
        ? Number(heightCmText)
        : ftInToCm(Number(heightFeetText), Number(heightInchesText));

    const currentWeightKg =
      weightUnit === "kg"
        ? Number(weightText)
        : lbToKg(Number(weightText));

    const needsTargetWeight =
      ageYears >= 18 &&
      (goalType === "lose_weight" || goalType === "gain_weight");

    const parsedTargetWeightKg =
      needsTargetWeight && targetWeightText.trim()
        ? weightUnit === "kg"
          ? Number(targetWeightText)
          : lbToKg(Number(targetWeightText))
        : null;

    const parsedTimelineDays =
      needsTargetWeight && timelineDaysText.trim()
        ? Number(timelineDaysText)
        : null;

    const parsed = onboardingProfileSchema.safeParse({
      displayName,
      dateOfBirth,
      ageYears,
      heightCm,
      currentWeightKg,
      targetWeightKg: parsedTargetWeightKg,
      timelineDays: parsedTimelineDays,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your inputs.");
      return;
    }

    const userId = sessionUser?.id ?? "local-preview-user";
    const timezone =
      Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

    const profile: UserProfile = {
      id: userId,
      displayName: parsed.data.displayName,
      dateOfBirth: parsed.data.dateOfBirth,
      sexForBmr,
      heightCm: parsed.data.heightCm,
      currentWeightKg: parsed.data.currentWeightKg,
      timezone,
      preferredWeightUnit: weightUnit,
      preferredHeightUnit: heightUnit,
      preferredFoodUnit: "g",
      preferredEnergyUnit: energyUnit,
      activityLevel,
    };

    const targetDate =
      parsed.data.timelineDays !== null
        ? new Date(Date.now() + parsed.data.timelineDays * 86_400_000)
            .toISOString()
            .slice(0, 10)
        : null;

    setProfile(profile);
    setGoalAndTarget(
      {
        userId,
        goalType,
        startingWeightKg: parsed.data.currentWeightKg,
        targetWeightKg: parsed.data.targetWeightKg,
        targetDate,
        timelineDays: parsed.data.timelineDays,
        status: "active",
      },
      null
    );
    setRoute("calorie_setup");
  }

  return (
    <ScreenContainer>
      <Text style={[styles.heading, { color: palette.textPrimary }]}>
        Personal Onboarding
      </Text>
      <Text style={[styles.subtitle, { color: palette.textMuted }]}>
        Values are stored in canonical metric units (kg, cm) so you can switch
        display units anytime without altering history.
      </Text>

      <Card>
        <TextField
          label="Display name"
          value={displayName}
          onChangeText={setDisplayName}
          placeholder="Your name"
        />
        <TextField
          label="Date of birth"
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          placeholder="YYYY-MM-DD"
          hint="Age is derived automatically for BMR calculations."
          autoCapitalize="none"
        />
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          BMR Equation Input
        </Text>
        <Text style={[styles.hint, { color: palette.textMuted }]}>
          Mifflin-St Jeor uses a sex-specific constant (+5 for male, -161 for
          female). Choose the option that fits you, or select manual entry to
          skip the formula.
        </Text>
        <View style={styles.chipGrid}>
          <OptionChip
            label="Male equation (+5)"
            selected={sexForBmr === "male"}
            onPress={() => setSexForBmr("male")}
          />
          <OptionChip
            label="Female equation (-161)"
            selected={sexForBmr === "female"}
            onPress={() => setSexForBmr("female")}
          />
          <OptionChip
            label="Manual target (skip equation)"
            selected={sexForBmr === "prefer_manual"}
            onPress={() => setSexForBmr("prefer_manual")}
          />
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Measurements & Preferred Units
        </Text>
        <View style={styles.row}>
          <View style={styles.flex}>
            <OptionChip
              label="Weight: kg"
              selected={weightUnit === "kg"}
              onPress={() => handleWeightUnitChange("kg")}
            />
          </View>
          <View style={styles.flex}>
            <OptionChip
              label="Weight: lb"
              selected={weightUnit === "lb"}
              onPress={() => handleWeightUnitChange("lb")}
            />
          </View>
        </View>

        <TextField
          label={`Current weight (${weightUnit})`}
          value={weightText}
          onChangeText={setWeightText}
          keyboardType="decimal-pad"
        />

        <View style={styles.row}>
          <View style={styles.flex}>
            <OptionChip
              label="Height: cm"
              selected={heightUnit === "cm"}
              onPress={() => handleHeightUnitChange("cm")}
            />
          </View>
          <View style={styles.flex}>
            <OptionChip
              label="Height: ft / in"
              selected={heightUnit === "ft_in"}
              onPress={() => handleHeightUnitChange("ft_in")}
            />
          </View>
        </View>

        {heightUnit === "cm" ? (
          <TextField
            label="Height (cm)"
            value={heightCmText}
            onChangeText={setHeightCmText}
            keyboardType="decimal-pad"
          />
        ) : (
          <View style={styles.row}>
            <View style={styles.flex}>
              <TextField
                label="Feet"
                value={heightFeetText}
                onChangeText={setHeightFeetText}
                keyboardType="number-pad"
              />
            </View>
            <View style={styles.flex}>
              <TextField
                label="Inches"
                value={heightInchesText}
                onChangeText={setHeightInchesText}
                keyboardType="number-pad"
              />
            </View>
          </View>
        )}

        <View style={styles.row}>
          <View style={styles.flex}>
            <OptionChip
              label="Energy: kcal"
              selected={energyUnit === "kcal"}
              onPress={() => setEnergyUnit("kcal")}
            />
          </View>
          <View style={styles.flex}>
            <OptionChip
              label="Energy: kJ"
              selected={energyUnit === "kJ"}
              onPress={() => setEnergyUnit("kJ")}
            />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Usual Daily Activity
        </Text>
        <View style={styles.chipGrid}>
          {(Object.keys(ACTIVITY_FACTORS) as ActivityLevel[]).map((key) => {
            const item = ACTIVITY_FACTORS[key];
            return (
              <OptionChip
                key={key}
                label={`${item.label} (×${item.factor})`}
                description={item.description}
                selected={activityLevel === key}
                onPress={() => setActivityLevel(key)}
              />
            );
          })}
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: palette.textPrimary }]}>
          Primary Goal
        </Text>
        <View style={styles.chipGrid}>
          {GOAL_OPTIONS.map((opt) => (
            <OptionChip
              key={opt.value}
              label={opt.label}
              selected={goalType === opt.value}
              onPress={() => setGoalType(opt.value)}
            />
          ))}
        </View>

        {goalType === "lose_weight" || goalType === "gain_weight" ? (
          <>
            <TextField
              label={`Target weight (${weightUnit})`}
              value={targetWeightText}
              onChangeText={setTargetWeightText}
              keyboardType="decimal-pad"
              placeholder={weightUnit === "kg" ? "63" : "139"}
            />
            <TextField
              label="Timeline (days)"
              value={timelineDaysText}
              onChangeText={setTimelineDaysText}
              keyboardType="number-pad"
              hint="Used to estimate a safe daily deficit or surplus."
            />
          </>
        ) : null}
      </Card>

      {error ? (
        <Text style={[styles.errorText, { color: palette.error }]}>{error}</Text>
      ) : null}

      <PrimaryButton
        label="Calculate BMR & Calorie Target"
        onPress={handleContinue}
      />
      <PrimaryButton
        label="Back"
        variant="secondary"
        onPress={() => setRoute(sessionUser ? "shared_space" : "welcome")}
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
    fontSize: 13,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
  },
  chipGrid: {
    gap: 8,
  },
  row: {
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
});
