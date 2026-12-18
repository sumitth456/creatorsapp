import { expect, test } from "@playwright/test";
test("preview shows booking requests and supports accept feedback", async ({ page }) => {
 await page.goto("/?preview=1");
 await expect(page.getByRole("heading",{name:"Bookings"})).toBeVisible();
 await expect(page.getByText("Priya Sharma")).toBeVisible();
 await page.getByRole("button",{name:"Accept",exact:true}).first().click();
 await expect(page.getByText(/Preview only/)).toBeVisible();
});
test("availability supports slots and copying", async ({ page }) => {
 await page.goto("/?preview=1");
 await page.getByRole("button",{name:/Manage availability/}).click();
 await expect(page.getByRole("heading",{name:"Availability"})).toBeVisible();
 await page.getByRole("button",{name:"Add time slot to Monday"}).click();
 await page.getByRole("button",{name:"Copy"}).nth(0).click();
 await expect(page.getByRole("dialog",{name:/Copy Monday/})).toBeVisible();
});
test("mobile navigation reaches unavailable dates", async ({ page }) => {
 await page.setViewportSize({width:390,height:844});
 await page.goto("/?preview=1");
 await page.getByRole("button",{name:"Open navigation"}).click();
 await expect(page.getByRole("navigation",{name:"Main navigation"})).toBeVisible();
 await page.getByRole("button",{name:"Open navigation"}).click();
 await page.getByRole("button",{name:/Manage availability/}).click();
 await page.getByRole("button",{name:"Add unavailable days"}).click();
 await expect(page.getByRole("dialog",{name:"Add unavailable days"})).toBeVisible();
});