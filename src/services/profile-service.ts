import type { GoalPlan, NutritionTarget, UserProfile } from "../types/app";
import { deriveAgeYears } from "../utils/unit-converter";
import { getSupabaseClient } from "./supabase";

export async function fetchUserProfileAndTarget(userId: string): Promise<{
  profile: UserProfile | null;
  target: NutritionTarget | null;
}> {
  const supabase = getSupabaseClient();

  const { data: p, error: pError } = await supabase
    .from("profiles")
    .select(
      "id, display_name, date_of_birth, sex_for_bmr, height_cm, current_weight_kg, activity_level, timezone, preferred_weight_unit, preferred_height_unit, preferred_food_unit, preferred_energy_unit"
    )
    .eq("id", userId)
    .maybeSingle();

  if (pError) {
    throw new Error(pError.message);
  }

  if (!p) {
    return { profile: null, target: null };
  }

  const profile: UserProfile = {
    id: p.id,
    displayName: p.display_name,
    dateOfBirth: p.date_of_birth,
    sexForBmr: p.sex_for_bmr,
    heightCm: Number(p.height_cm),
    currentWeightKg: Number(p.current_weight_kg),
    activityLevel: p.activity_level,
    timezone: p.timezone,
    preferredWeightUnit: p.preferred_weight_unit,
    preferredHeightUnit: p.preferred_height_unit,
    preferredFoodUnit: p.preferred_food_unit,
    preferredEnergyUnit: p.preferred_energy_unit,
  };

  const { data: t, error: tError } = await supabase
    .from("nutrition_targets")
    .select(
      "id, user_id, bmr_kcal, tdee_kcal, daily_calorie_target, protein_g, carbs_g, fat_g, calculation_method, calculation_inputs"
    )
    .eq("user_id", userId)
    .eq("is_current", true)
    .order("effective_from", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (tError) {
    throw new Error(tError.message);
  }

  let target: NutritionTarget | null = t
    ? {
        id: t.id,
        userId: t.user_id,
        bmrKcal: t.bmr_kcal,
        tdeeKcal: t.tdee_kcal,
        dailyCalorieTarget: t.daily_calorie_target,
        proteinG: t.protein_g,
        carbsG: t.carbs_g,
        fatG: t.fat_g,
        calculationMethod: t.calculation_method,
        calculationInputs: t.calculation_inputs ?? {},
      }
    : null;

  // Defense-in-depth: never expose calorie/BMR/TDEE targets for users under 18.
  if (
    target &&
    deriveAgeYears(profile.dateOfBirth) < 18 &&
    (target.dailyCalorieTarget !== null ||
      target.bmrKcal !== null ||
      target.tdeeKcal !== null)
  ) {
    target = {
      userId: profile.id,
      bmrKcal: null,
      tdeeKcal: null,
      dailyCalorieTarget: null,
      proteinG: null,
      carbsG: null,
      fatG: null,
      calculationMethod: "under_18_neutral_tracking_v1",
      calculationInputs: { reason: "client_under_18_guard" },
    };
  }

  return { profile, target };
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("profiles").upsert({
    id: profile.id,
    display_name: profile.displayName,
    date_of_birth: profile.dateOfBirth,
    sex_for_bmr: profile.sexForBmr,
    height_cm: profile.heightCm,
    current_weight_kg: profile.currentWeightKg,
    activity_level: profile.activityLevel,
    timezone: profile.timezone,
    preferred_weight_unit: profile.preferredWeightUnit,
    preferred_height_unit: profile.preferredHeightUnit,
    preferred_food_unit: profile.preferredFoodUnit,
    preferred_energy_unit: profile.preferredEnergyUnit,
  });

  if (error) {
    throw new Error(error.message);
  }
}

export async function saveGoalAndTarget(
  goal: GoalPlan,
  target: NutritionTarget,
  dateOfBirth?: string
): Promise<void> {
  if (dateOfBirth) {
    const ageYears = deriveAgeYears(dateOfBirth);
    if (ageYears < 18) {
      if (goal.goalType === "lose_weight") {
        throw new Error(
          "Weight-loss goals are disabled for users under 18."
        );
      }
      if (
        target.dailyCalorieTarget !== null ||
        target.bmrKcal !== null ||
        target.tdeeKcal !== null
      ) {
        throw new Error(
          "Calorie targets are disabled for users under 18."
        );
      }
    }
  }

  const supabase = getSupabaseClient();

  const { error: goalError } = await supabase.from("goals").insert({
    user_id: goal.userId,
    goal_type: goal.goalType,
    starting_weight_kg: goal.startingWeightKg,
    target_weight_kg: goal.targetWeightKg,
    target_date: goal.targetDate,
    status: goal.status,
  });

  if (goalError) {
    throw new Error(goalError.message);
  }

  const { error: targetError } = await supabase
    .from("nutrition_targets")
    .insert({
      user_id: target.userId,
      bmr_kcal: target.bmrKcal,
      tdee_kcal: target.tdeeKcal,
      daily_calorie_target: target.dailyCalorieTarget,
      protein_g: target.proteinG,
      carbs_g: target.carbsG,
      fat_g: target.fatG,
      calculation_method: target.calculationMethod,
      calculation_inputs: target.calculationInputs,
      is_current: true,
    });

  if (targetError) {
    throw new Error(targetError.message);
  }
}
