import type { ActivityLevel, GoalType, SexForBmr } from "../types/app";

/**
 * Standard activity multipliers applied to BMR to estimate TDEE.
 * Presented to the user as estimates, not medical measurements.
 */
export const ACTIVITY_FACTORS: Record<
  ActivityLevel,
  { factor: number; label: string; description: string }
> = {
  sedentary: {
    factor: 1.2,
    label: "Sedentary",
    description: "Mostly sitting, desk work, minimal daily movement.",
  },
  light: {
    factor: 1.375,
    label: "Lightly active",
    description: "Light daily walking or 1–3 light exercise sessions/week.",
  },
  moderate: {
    factor: 1.55,
    label: "Moderately active",
    description: "Active daily routine or 3–5 moderate sessions/week.",
  },
  active: {
    factor: 1.725,
    label: "Very active",
    description: "Physically demanding routine or 6–7 hard sessions/week.",
  },
  very_active: {
    factor: 1.9,
    label: "Extra active",
    description: "Intense daily physical work or twice-daily training.",
  },
};

/**
 * Approximate energy equivalent of 1 kg of body weight change (~7,700 kcal).
 */
export const KCAL_PER_KG_BODY_WEIGHT = 7700;

/**
 * Conservative minimum daily calorie safety floors.
 * Must be reviewed by a qualified professional before production use.
 */
export const SAFETY_FLOOR_KCAL: Record<SexForBmr, number> = {
  female: 1200,
  male: 1500,
  prefer_manual: 1200,
};

export const MAX_SAFE_WEEKLY_LOSS_KG = 1.0;
export const MAX_SAFE_WEEKLY_GAIN_KG = 0.5;

export interface BmrInput {
  weightKg: number;
  heightCm: number;
  ageYears: number;
  sexForBmr: SexForBmr;
}

/**
 * Mifflin-St Jeor BMR equation.
 * Returns null when sexForBmr is "prefer_manual" so no equation is silently assumed.
 */
export function calculateMifflinStJeorBmr(input: BmrInput): number | null {
  if (input.sexForBmr === "prefer_manual") {
    return null;
  }

  const base =
    10 * input.weightKg + 6.25 * input.heightCm - 5 * input.ageYears;
  const raw = input.sexForBmr === "male" ? base + 5 : base - 161;
  return Math.round(raw);
}

export function calculateTdee(
  bmrKcal: number,
  activityLevel: ActivityLevel
): number {
  const { factor } = ACTIVITY_FACTORS[activityLevel];
  return Math.round(bmrKcal * factor);
}

export interface CaloriePlanInput {
  ageYears?: number;
  sexForBmr: SexForBmr;
  bmrKcal: number | null;
  tdeeKcal: number | null;
  goalType: GoalType;
  currentWeightKg: number;
  targetWeightKg: number | null;
  timelineDays: number | null;
  manualCalorieTargetKcal?: number | null;
}

export interface CaloriePlanResult {
  bmrKcal: number | null;
  tdeeKcal: number | null;
  dailyCalorieTarget: number | null;
  dailyDeltaKcal: number;
  estimatedWeeklyChangeKg: number;
  safetyFloorKcal: number;
  wasClampedToSafetyFloor: boolean;
  isUnder18Restricted: boolean;
  warnings: string[];
  assumptions: string[];
  calculationMethod: string;
}

export function calculateCalorieGoalPlan(
  input: CaloriePlanInput
): CaloriePlanResult {
  const safetyFloorKcal = SAFETY_FLOOR_KCAL[input.sexForBmr];
  const warnings: string[] = [];
  const assumptions: string[] = [
    "BMR and TDEE are population-level estimates, not medical measurements.",
    "Assumes ~7,700 kcal per kg of body-weight change over time.",
  ];

  if (input.ageYears !== undefined && input.ageYears < 18) {
    return {
      bmrKcal: null,
      tdeeKcal: null,
      dailyCalorieTarget: null,
      dailyDeltaKcal: 0,
      estimatedWeeklyChangeKg: 0,
      safetyFloorKcal,
      wasClampedToSafetyFloor: false,
      isUnder18Restricted: true,
      warnings: [
        "Users under 18 should not rely on automated calorie-deficit targets or weight-loss timelines. Consult a qualified healthcare professional or guardian. Neutral food and activity tracking remains available.",
      ],
      assumptions: [
        "Automated calorie-deficit and restrictive targets are disabled for users under 18.",
      ],
      calculationMethod: "under_18_neutral_tracking_v1",
    };
  }

  if (input.sexForBmr === "prefer_manual" || input.tdeeKcal === null) {
    const requested = input.manualCalorieTargetKcal ?? 2000;
    const clamped = Math.max(safetyFloorKcal, Math.round(requested));
    const wasClamped = clamped !== Math.round(requested);
    if (wasClamped) {
      warnings.push(
        `Target raised to conservative safety floor (${safetyFloorKcal} kcal/day).`
      );
    }
    return {
      bmrKcal: null,
      tdeeKcal: null,
      dailyCalorieTarget: clamped,
      dailyDeltaKcal: 0,
      estimatedWeeklyChangeKg: 0,
      safetyFloorKcal,
      wasClampedToSafetyFloor: wasClamped,
      isUnder18Restricted: false,
      warnings,
      assumptions: [
        "Manual calorie target selected without a sex-based BMR equation.",
        ...assumptions,
      ],
      calculationMethod: "manual_target_v1",
    };
  }

  let dailyDeltaKcal = 0;
  let estimatedWeeklyChangeKg = 0;

  const isWeightGoal =
    input.goalType === "lose_weight" || input.goalType === "gain_weight";

  if (
    isWeightGoal &&
    input.targetWeightKg !== null &&
    input.timelineDays !== null &&
    input.timelineDays > 0
  ) {
    const weightDiffKg = input.targetWeightKg - input.currentWeightKg;
    const rawDailyDelta = Math.round(
      (weightDiffKg * KCAL_PER_KG_BODY_WEIGHT) / input.timelineDays
    );
    const rawWeeklyChange = (weightDiffKg / input.timelineDays) * 7;

    if (input.goalType === "lose_weight" && weightDiffKg >= 0) {
      warnings.push(
        "Target weight is not below current weight; defaulting to maintenance calories."
      );
    } else if (input.goalType === "gain_weight" && weightDiffKg <= 0) {
      warnings.push(
        "Target weight is not above current weight; defaulting to maintenance calories."
      );
    } else {
      dailyDeltaKcal = rawDailyDelta;
      estimatedWeeklyChangeKg = Math.round(rawWeeklyChange * 100) / 100;

      if (
        input.goalType === "lose_weight" &&
        Math.abs(rawWeeklyChange) > MAX_SAFE_WEEKLY_LOSS_KG
      ) {
        const maxDailyDeficit = -Math.round(
          (MAX_SAFE_WEEKLY_LOSS_KG * KCAL_PER_KG_BODY_WEIGHT) / 7
        );
        dailyDeltaKcal = Math.max(rawDailyDelta, maxDailyDeficit);
        estimatedWeeklyChangeKg = -MAX_SAFE_WEEKLY_LOSS_KG;
        warnings.push(
          `Requested loss rate exceeds ${MAX_SAFE_WEEKLY_LOSS_KG} kg/week; deficit capped for safety.`
        );
      }

      if (
        input.goalType === "gain_weight" &&
        rawWeeklyChange > MAX_SAFE_WEEKLY_GAIN_KG
      ) {
        const maxDailySurplus = Math.round(
          (MAX_SAFE_WEEKLY_GAIN_KG * KCAL_PER_KG_BODY_WEIGHT) / 7
        );
        dailyDeltaKcal = Math.min(rawDailyDelta, maxDailySurplus);
        estimatedWeeklyChangeKg = MAX_SAFE_WEEKLY_GAIN_KG;
        warnings.push(
          `Requested gain rate exceeds ${MAX_SAFE_WEEKLY_GAIN_KG} kg/week; surplus capped for safety.`
        );
      }
    }
  }

  const rawTarget = input.tdeeKcal + dailyDeltaKcal;
  const dailyCalorieTarget = Math.max(safetyFloorKcal, Math.round(rawTarget));
  const wasClampedToSafetyFloor = dailyCalorieTarget !== Math.round(rawTarget);

  if (wasClampedToSafetyFloor) {
    warnings.push(
      `Calculated target (${Math.round(rawTarget)} kcal) is below the conservative safety floor (${safetyFloorKcal} kcal/day) and was raised to ${dailyCalorieTarget} kcal/day.`
    );
  }

  return {
    bmrKcal: input.bmrKcal,
    tdeeKcal: input.tdeeKcal,
    dailyCalorieTarget,
    dailyDeltaKcal: dailyCalorieTarget - input.tdeeKcal,
    estimatedWeeklyChangeKg,
    safetyFloorKcal,
    wasClampedToSafetyFloor,
    isUnder18Restricted: false,
    warnings,
    assumptions,
    calculationMethod: "mifflin_st_jeor_v1",
  };
}
