import { create } from "zustand";

import type { ThemeMode } from "../constants/theme";
import type {
  GoalPlan,
  NutritionTarget,
  SessionUser,
  SharedSpace,
  SharedSpaceMember,
  UserProfile,
} from "../types/app";
import { reconcileProfileDobTransition } from "../utils/dob-transition";

export type AppRoute =
  | "welcome"
  | "auth"
  | "shared_space"
  | "onboarding"
  | "calorie_setup"
  | "home";

interface AppState {
  route: AppRoute;
  themeMode: ThemeMode;
  sessionUser: SessionUser | null;
  sharedSpace: SharedSpace | null;
  members: SharedSpaceMember[];
  profile: UserProfile | null;
  goalPlan: GoalPlan | null;
  nutritionTarget: NutritionTarget | null;

  setRoute: (route: AppRoute) => void;
  setThemeMode: (mode: ThemeMode) => void;
  setSessionUser: (user: SessionUser | null) => void;
  setSharedSpaceData: (
    space: SharedSpace | null,
    members: SharedSpaceMember[]
  ) => void;
  setProfile: (profile: UserProfile | null) => void;
  setGoalAndTarget: (
    goal: GoalPlan | null,
    target: NutritionTarget | null
  ) => void;
  resetSession: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  route: "welcome",
  themeMode: "system",
  sessionUser: null,
  sharedSpace: null,
  members: [],
  profile: null,
  goalPlan: null,
  nutritionTarget: null,

  setRoute: (route) => set({ route }),
  setThemeMode: (themeMode) => set({ themeMode }),
  setSessionUser: (sessionUser) => set({ sessionUser }),
  setSharedSpaceData: (sharedSpace, members) => set({ sharedSpace, members }),
  setProfile: (profile) =>
    set((state) => {
      if (!profile) {
        return { profile: null };
      }
      const reconciled = reconcileProfileDobTransition({
        userId: profile.id,
        previousDob: state.profile?.dateOfBirth ?? null,
        nextDob: profile.dateOfBirth,
        activeGoal: state.goalPlan,
        currentTarget: state.nutritionTarget,
      });
      return {
        profile,
        goalPlan: reconciled.activeGoal,
        nutritionTarget: reconciled.currentTarget,
      };
    }),
  setGoalAndTarget: (goalPlan, nutritionTarget) =>
    set({ goalPlan, nutritionTarget }),
  resetSession: () =>
    set({
      route: "welcome",
      sessionUser: null,
      sharedSpace: null,
      members: [],
      profile: null,
      goalPlan: null,
      nutritionTarget: null,
    }),
}));
