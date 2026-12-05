import { describe, expect, it } from "vitest";

import { saveGoalAndTarget } from "../profile-service";

describe("profile-service under-18 safeguards", () => {
  const minorDob = new Date(Date.UTC(new Date().getUTCFullYear() - 16, 0, 1))
    .toISOString()
    .slice(0, 10);

  it("rejects weight-loss goals for users under 18", async () => {
    await expect(
      saveGoalAndTarget(
        {
          userId: "u1",
          goalType: "lose_weight",
          startingWeightKg: 60,
          targetWeightKg: 54,
          targetDate: null,
          timelineDays: null,
          status: "active",
        },
        {
          userId: "u1",
          bmrKcal: null,
          tdeeKcal: null,
          dailyCalorieTarget: null,
          proteinG: null,
          carbsG: null,
          fatG: null,
          calculationMethod: "under_18_neutral_tracking_v1",
          calculationInputs: {},
        },
        minorDob
      )
    ).rejects.toThrow("Weight-loss goals are disabled for users under 18.");
  });

  it("rejects non-null calorie targets for users under 18", async () => {
    await expect(
      saveGoalAndTarget(
        {
          userId: "u1",
          goalType: "general_wellness",
          startingWeightKg: 60,
          targetWeightKg: null,
          targetDate: null,
          timelineDays: null,
          status: "active",
        },
        {
          userId: "u1",
          bmrKcal: 1350,
          tdeeKcal: 1850,
          dailyCalorieTarget: 1500,
          proteinG: null,
          carbsG: null,
          fatG: null,
          calculationMethod: "mifflin_st_jeor_v1",
          calculationInputs: {},
        },
        minorDob
      )
    ).rejects.toThrow("Calorie targets are disabled for users under 18.");
  });
});
