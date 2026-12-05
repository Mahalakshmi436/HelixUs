export type MemberRole = "owner" | "member";
export type MembershipStatus = "active" | "left";
export type SexForBmr = "male" | "female" | "prefer_manual";

export type ActivityLevel =
  | "sedentary"
  | "light"
  | "moderate"
  | "active"
  | "very_active";

export type GoalType =
  | "lose_weight"
  | "gain_weight"
  | "maintain_weight"
  | "improve_nutrition"
  | "build_muscle"
  | "general_wellness";

export type WeightUnit = "kg" | "lb";
export type HeightUnit = "cm" | "ft_in";
export type FoodUnit = "g" | "servings";
export type EnergyUnit = "kcal" | "kJ";

export interface WorkspaceSummary {
  appName: string;
  maxMembers: 2;
  privacyMode: "private-invite-only";
}

export interface SessionUser {
  id: string;
  email: string;
}

export interface UserProfile {
  id: string;
  displayName: string;
  dateOfBirth: string; // YYYY-MM-DD
  sexForBmr: SexForBmr;
  heightCm: number;
  currentWeightKg: number;
  timezone: string;
  preferredWeightUnit: WeightUnit;
  preferredHeightUnit: HeightUnit;
  preferredFoodUnit: FoodUnit;
  preferredEnergyUnit: EnergyUnit;
  activityLevel: ActivityLevel;
}

export interface SharedSpace {
  id: string;
  name: string;
  inviteCode: string;
  createdBy: string;
}

export interface SharedSpaceMember {
  id: string;
  sharedSpaceId: string;
  userId: string;
  displayName: string;
  role: MemberRole;
  status: MembershipStatus;
}

export interface GoalPlan {
  id?: string;
  userId: string;
  goalType: GoalType;
  startingWeightKg: number;
  targetWeightKg: number | null;
  targetDate: string | null; // YYYY-MM-DD
  timelineDays: number | null;
  status: "active" | "completed" | "archived";
}

export interface NutritionTarget {
  id?: string;
  userId: string;
  bmrKcal: number | null;
  tdeeKcal: number | null;
  dailyCalorieTarget: number | null;
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
  calculationMethod: string;
  calculationInputs: Record<string, unknown>;
}
