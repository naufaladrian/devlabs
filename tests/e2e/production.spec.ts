import { expect, test } from "@playwright/test";

test("renders the home page on direct navigation", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole("main").getByRole("heading", { level: 1 }),
  ).toBeVisible();
});

test("returns a 404 for an unknown route", async ({ page }) => {
  const response = await page.goto("/missing-phase-1a1-route");

  expect(response?.status()).toBe(404);
});
