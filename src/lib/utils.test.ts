import { describe, expect, it } from "vitest";
import { formatCurrency, isValidTimeRange, minutesToTime } from "./utils";
describe("time and currency helpers", () => {
 it("formats currency and local times", () => { expect(formatCurrency(150000)).toContain("1,500"); expect(minutesToTime(0)).toBe("12:00 AM"); expect(minutesToTime(720)).toBe("12:00 PM"); });
 it("rejects invalid time ranges", () => { expect(isValidTimeRange(600,720)).toBe(true); expect(isValidTimeRange(720,720)).toBe(false); expect(isValidTimeRange(-1,50)).toBe(false); });
});