const LB_PER_KG = 2.2046226218;
const CM_PER_INCH = 2.54;
const INCHES_PER_FOOT = 12;
const KJ_PER_KCAL = 4.184;

export function roundTo(value: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function kgToLb(kg: number): number {
  return roundTo(kg * LB_PER_KG, 1);
}

export function lbToKg(lb: number): number {
  return roundTo(lb / LB_PER_KG, 2);
}

export function cmToFtIn(cm: number): { feet: number; inches: number } {
  const totalInches = Math.round(cm / CM_PER_INCH);
  const feet = Math.floor(totalInches / INCHES_PER_FOOT);
  const inches = totalInches % INCHES_PER_FOOT;
  return { feet, inches };
}

export function ftInToCm(feet: number, inches: number): number {
  const totalInches = feet * INCHES_PER_FOOT + inches;
  return roundTo(totalInches * CM_PER_INCH, 1);
}

export function kcalToKj(kcal: number): number {
  return Math.round(kcal * KJ_PER_KCAL);
}

export function kjToKcal(kj: number): number {
  return Math.round(kj / KJ_PER_KCAL);
}

/**
 * Derive completed years of age from an ISO date string (YYYY-MM-DD).
 * Throws if the date format is invalid or in the future relative to referenceDate.
 */
export function deriveAgeYears(
  dateOfBirthIso: string,
  referenceDate: Date = new Date()
): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateOfBirthIso.trim());
  if (!match) {
    throw new Error("Date of birth must be in YYYY-MM-DD format.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dob = new Date(Date.UTC(year, month - 1, day));

  if (
    dob.getUTCFullYear() !== year ||
    dob.getUTCMonth() !== month - 1 ||
    dob.getUTCDate() !== day
  ) {
    throw new Error("Date of birth is not a valid calendar date.");
  }

  const refYear = referenceDate.getUTCFullYear();
  const refMonth = referenceDate.getUTCMonth() + 1;
  const refDay = referenceDate.getUTCDate();

  let age = refYear - year;
  if (refMonth < month || (refMonth === month && refDay < day)) {
    age -= 1;
  }

  if (age < 0) {
    throw new Error("Date of birth cannot be in the future.");
  }

  return age;
}
