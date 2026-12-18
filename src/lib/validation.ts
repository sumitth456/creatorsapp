import { z } from "zod";

export const emailSchema = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
export const passwordSchema = z.string().min(12).max(128);
export const profileSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  username: z.string().trim().regex(/^[a-zA-Z0-9_]{3,30}$/),
  bio: z.string().trim().max(500).optional(),
  timezone: z.string().trim().min(1).max(64)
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
  message: z.string().trim().max(500).optional()
}).refine((value) => value.action === "cancel-all" || Boolean(value.bookingId), "Booking is required.");
