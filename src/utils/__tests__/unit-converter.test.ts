import { describe, expect, it } from "vitest";

import {
  cmToFtIn,
  deriveAgeYears,
  ftInToCm,
  kcalToKj,
  kgToLb,
  kjToKcal,
  lbToKg,
} from "../unit-converter";

describe("unit-converter", () => {
  it("converts kg to lb and back", () => {
    expect(kgToLb(70)).toBe(154.3);
    expect(lbToKg(154.3)).toBeCloseTo(69.99, 1);
  });

  it("converts cm to ft/in and back", () => {
    expect(cmToFtIn(175)).toEqual({ feet: 5, inches: 9 });
    expect(ftInToCm(5, 9)).toBeCloseTo(175.3, 1);
  });

  it("converts kcal to kJ and back", () => {
    expect(kcalToKj(2000)).toBe(8368);
    expect(kjToKcal(8368)).toBe(2000);
  });

  it("derives age accurately before and after birthday", () => {
    const ref = new Date(Date.UTC(2026, 5, 15)); // 2026-06-15
    expect(deriveAgeYears("1998-06-14", ref)).toBe(28);
    expect(deriveAgeYears("1998-06-15", ref)).toBe(28);
    expect(deriveAgeYears("1998-06-16", ref)).toBe(27);
  });

  it("rejects invalid or future dates of birth", () => {
    const ref = new Date(Date.UTC(2026, 5, 15));
    expect(() => deriveAgeYears("1998-02-30", ref)).toThrow();
    expect(() => deriveAgeYears("2027-01-01", ref)).toThrow();
  });
});
