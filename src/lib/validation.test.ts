import { describe, expect, it } from "vitest";
import { availabilitySchema, isStrongPassword, normalizeIndianPhone, passwordSchema, usernameSchema } from "./validation";
import { callPhase, greetingFor, minutesUntil } from "./booking-utils";
import { formatCurrency } from "./utils";

describe("password rules from the assignment", () => {
  it("accepts 8+ characters with a letter, number, and symbol", () => {
    expect(isStrongPassword("Passw0rd!")).toBe(true);
    expect(passwordSchema.parse("Passw0rd!")).toBe("Passw0rd!");
  });
  it("rejects weak passwords", () => {
    expect(isStrongPassword("weak123")).toBe(false);
    expect(() => passwordSchema.parse("weak123")).toThrow();
    expect(() => passwordSchema.parse("short1!")).toThrow();
  });
});

describe("username rules", () => {
  it("allows letters, numbers, dots, and underscores", () => {
    expect(usernameSchema.parse("aanya.kapoor")).toBe("aanya.kapoor");
    expect(usernameSchema.parse("aanya_k")).toBe("aanya_k");
  });
  it("rejects short or invalid names", () => {
    expect(() => usernameSchema.parse("ab")).toThrow();
    expect(() => usernameSchema.parse("aanya kapoor")).toThrow();
  });
});

describe("availability overlap", () => {
  const days = Array.from({ length: 7 }, (_, weekday) => ({ weekday, slots: weekday === 1 ? [{ startMinute: 600, endMinute: 780 }, { startMinute: 900, endMinute: 1080 }] : [] }));
  it("accepts non-overlapping slots", () => {
    expect(availabilitySchema.parse({ timezone: "Asia/Kolkata", days }).days[1].slots).toHaveLength(2);
  });
  it("rejects overlapping slots", () => {
    const overlapping = days.map((day) => day.weekday === 1 ? { ...day, slots: [{ startMinute: 600, endMinute: 780 }, { startMinute: 720, endMinute: 840 }] } : day);
    expect(() => availabilitySchema.parse({ timezone: "Asia/Kolkata", days: overlapping })).toThrow();
  });
});

describe("booking helpers", () => {
  it("formats prices and call phases", () => {
    expect(formatCurrency(150000)).toContain("1,500");
    const start = new Date(Date.now() + 8 * 60_000).toISOString();
    expect(callPhase(start, 30)).toBe("soon");
    expect(minutesUntil(start)).toBeGreaterThan(0);
    expect(greetingFor("Aanya", new Date("2026-10-08T15:00:00"))).toContain("Aanya");
  });
  it("normalizes Indian mobile numbers", () => {
    expect(normalizeIndianPhone("9876543210")).toBe("+919876543210");
  });
});
