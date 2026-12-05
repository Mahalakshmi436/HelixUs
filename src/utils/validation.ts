import { z } from "zod";

export const authCredentialsSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password must be 128 characters or fewer."),
});

export const createSpaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Space name must be at least 2 characters.")
    .max(50, "Space name must be 50 characters or fewer."),
});

export const joinSpaceSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .min(6, "Invite code must be at least 6 characters.")
    .max(20, "Invite code is too long."),
});

export const onboardingProfileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required.")
    .max(40, "Display name must be 40 characters or fewer."),
  dateOfBirth: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD format for date of birth."),
  ageYears: z
    .number()
    .int()
    .min(13, "Must be at least 13 years old.")
    .max(120, "Enter a realistic date of birth."),
  heightCm: z
    .number()
    .min(100, "Height must be at least 100 cm.")
    .max(250, "Height must be 250 cm or less."),
  currentWeightKg: z
    .number()
    .min(30, "Weight must be at least 30 kg.")
    .max(300, "Weight must be 300 kg or less."),
  targetWeightKg: z
    .number()
    .min(30, "Target weight must be at least 30 kg.")
    .max(300, "Target weight must be 300 kg or less.")
    .nullable(),
  timelineDays: z
    .number()
    .int()
    .min(14, "Timeline must be at least 14 days.")
    .max(1095, "Timeline must be 3 years or less.")
    .nullable(),
});
