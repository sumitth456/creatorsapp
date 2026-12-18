import { expect, test } from "@playwright/test";

test("preview shows booking requests and accepts locally", async ({ page }) => {
  await page.goto("/?preview=1");
  await expect(page.getByRole("heading", { name: "Bookings" })).toBeVisible();
  await expect(page.getByText("Priya Sharma")).toBeVisible();
  await page.getByRole("button", { name: "Accept", exact: true }).first().click();
  await expect(page.getByText(/Preview only/)).toBeVisible();
});

test("availability supports slots, copying, and unavailable dates", async ({ page }) => {
  await page.goto("/?preview=1");
  await page.getByRole("button", { name: /Manage availability/ }).click();
  await expect(page.getByRole("heading", { name: "Availability" })).toBeVisible();
  await page.getByRole("button", { name: "Add time slot to Monday" }).click();
  await page.getByRole("button", { name: "Copy" }).nth(0).click();
  await expect(page.getByRole("dialog", { name: /Copy Monday/ })).toBeVisible();
  await page.getByLabel("Tuesday", { exact: true }).check();
  await page.getByRole("button", { name: "Copy to 1 day" }).click();
  await expect(page.getByText(/Hours copied/)).toBeVisible();
  await page.getByRole("button", { name: "Add unavailable days" }).click();
  await expect(page.getByRole("dialog", { name: "Add unavailable days" })).toBeVisible();
});

test("mobile navigation opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/?preview=1");
  const menu = page.getByRole("button", { name: "Open navigation" });
  const sidebar = page.locator(".sidebar");
  await menu.click();
  await expect(sidebar).toHaveClass(/sidebar-open/);
  await page.getByRole("button", { name: "Close navigation" }).click();
  await expect(sidebar).not.toHaveClass(/sidebar-open/);
});
