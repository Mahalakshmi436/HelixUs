import { describe, expect, it } from "vitest";

import {
  calculateCalorieGoalPlan,
  calculateMifflinStJeorBmr,
  calculateTdee,
} from "../calorie-calculator";

describe("calorie-calculator", () => {
  it("calculates Mifflin-St Jeor BMR for male and female", () => {
    expect(
      calculateMifflinStJeorBmr({
        weightKg: 70,
        heightCm: 175,
        ageYears: 28,
        sexForBmr: "male",
      })
    ).toBe(1659);

    expect(
      calculateMifflinStJeorBmr({
        weightKg: 60,
        heightCm: 165,
        ageYears: 28,
        sexForBmr: "female",
      })
    ).toBe(1330);
  });

  it("returns null BMR when manual mode is selected", () => {
    expect(
      calculateMifflinStJeorBmr({
        weightKg: 70,
        heightCm: 175,
        ageYears: 28,
        sexForBmr: "prefer_manual",
      })
    ).toBeNull();
  });

  it("calculates TDEE from BMR and activity level", () => {
    expect(calculateTdee(1659, "moderate")).toBe(2571);
    expect(calculateTdee(1330, "sedentary")).toBe(1596);
  });

  it("caps aggressive weight-loss timelines and enforces safety floor", () => {
    const plan = calculateCalorieGoalPlan({
      sexForBmr: "female",
      bmrKcal: 1330,
      tdeeKcal: 1596,
      goalType: "lose_weight",
      currentWeightKg: 60,
      targetWeightKg: 45,
      timelineDays: 30,
    });

    expect(plan.wasClampedToSafetyFloor).toBe(true);
    expect(plan.dailyCalorieTarget).toBe(1200);
    expect(plan.warnings.length).toBeGreaterThanOrEqual(2);
  });

  it("calculates safe weight-gain surplus within weekly cap", () => {
    const plan = calculateCalorieGoalPlan({
      sexForBmr: "male",
      bmrKcal: 1659,
      tdeeKcal: 2571,
      goalType: "gain_weight",
      currentWeightKg: 70,
      targetWeightKg: 73,
      timelineDays: 84,
    });

    expect(plan.wasClampedToSafetyFloor).toBe(false);
    expect(plan.dailyCalorieTarget).toBeGreaterThan(2571);
    expect(plan.estimatedWeeklyChangeKg).toBe(0.25);
  });

  it("blocks calorie-deficit and restrictive targets for users under 18", () => {
    const plan = calculateCalorieGoalPlan({
      ageYears: 16,
      sexForBmr: "female",
      bmrKcal: 1350,
      tdeeKcal: 1850,
      goalType: "lose_weight",
      currentWeightKg: 58,
      targetWeightKg: 50,
      timelineDays: 60,
    });

    expect(plan.isUnder18Restricted).toBe(true);
    expect(plan.dailyCalorieTarget).toBeNull();
    expect(plan.dailyDeltaKcal).toBe(0);
    expect(plan.estimatedWeeklyChangeKg).toBe(0);
    expect(plan.warnings[0]).toContain("under 18");
  });
});
