import { z } from "zod";

export const emailSchema = z.string().trim().email("Please enter a valid email address.").max(254).transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Password must be 8+ characters and include a letter, a number, and a symbol.")
  .max(128)
  .regex(/[A-Za-z]/, "Password must be 8+ characters and include a letter, a number, and a symbol.")
  .regex(/[0-9]/, "Password must be 8+ characters and include a letter, a number, and a symbol.")
  .regex(/[^A-Za-z0-9]/, "Password must be 8+ characters and include a letter, a number, and a symbol.");

export const usernameSchema = z.string().trim().regex(/^[a-zA-Z0-9._]{3,30}$/, "Usernames must be 3–30 letters, numbers, dots, or underscores.");

export const phoneSchema = z.string().trim().regex(/^\+91[6-9]\d{9}$/, "Enter a valid Indian mobile number.");

export const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  username: usernameSchema,
  bio: z.string().trim().max(500).optional(),
  timezone: z.string().trim().min(1).max(64)
});

export const websiteSchema = z.object({
  themeColor: z.enum(["purple", "charcoal", "orange", "red"]),
  themeFont: z.enum(["Geist", "Figtree", "DM Sans", "Urbanist"]),
  complete: z.boolean().optional()
});

export const availabilitySchema = z.object({
  timezone: z.string().trim().min(1).max(64),
  days: z.array(z.object({
    weekday: z.number().int().min(0).max(6),
    slots: z.array(z.object({
      startMinute: z.number().int().min(0).max(1439),
      endMinute: z.number().int().min(1).max(1440)
    })).max(12)
  })).length(7)
}).superRefine(({ days }, context) => {
  if (new Set(days.map((day) => day.weekday)).size !== 7) {
    context.addIssue({ code: "custom", message: "Each weekday must appear once." });
  }
  days.forEach((day) => {
    const slots = [...day.slots].sort((a, b) => a.startMinute - b.startMinute);
    slots.forEach((slot, index) => {
      if (slot.startMinute >= slot.endMinute || (index > 0 && slots[index - 1].endMinute > slot.startMinute)) {
        context.addIssue({ code: "custom", message: "Time slots must be valid and cannot overlap." });
      }
    });
  });
});

export const unavailableDaysSchema = z.object({
  dates: z.array(z.iso.date()).min(1).max(90),
  label: z.string().trim().max(100).optional()
});

export const bookingActionSchema = z.object({
  action: z.enum(["accept", "decline", "cancel", "cancel-all"]),
  bookingId: z.string().min(1).optional(),
  reason: z.string().trim().max(120).optional(),
  message: z.string().trim().max(300).optional(),
  sendBookingLink: z.boolean().optional()
}).refine((value) => value.action === "cancel-all" || Boolean(value.bookingId), "Booking is required.");

export function passwordIssues(password: string) {
  return {
    length: password.length >= 8,
    letter: /[A-Za-z]/.test(password),
    number: /[0-9]/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password)
  };
}

export function isStrongPassword(password: string) {
  const issues = passwordIssues(password);
  return issues.length && issues.letter && issues.number && issues.symbol;
}

export function normalizeIndianPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 10) return "+91" + digits;
  if (digits.length === 12 && digits.startsWith("91")) return "+" + digits;
  if (value.trim().startsWith("+") && digits.length === 12 && digits.startsWith("91")) return "+" + digits;
  return value.trim();
}

export function firstZodMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Check the submitted details.";
}
