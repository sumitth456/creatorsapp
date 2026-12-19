import { describe, expect, it } from "vitest";

const base = process.env.APP_URL ?? "http://127.0.0.1:3000";
const enabled = process.env.RUN_API_TESTS === "1";

describe.skipIf(!enabled)("auth API", () => {
  it("rejects invalid registration details with a specific message", async () => {
    const response = await fetch(base + "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "not-an-email", password: "short" })
    });
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.error).not.toBe("Registration could not be completed. Check the submitted details.");
  });
});
