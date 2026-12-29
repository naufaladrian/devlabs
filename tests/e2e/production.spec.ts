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

test("returns a 404 and a link to Overview for an unknown tool", async ({
  page,
}) => {
  const response = await page.goto("/tools/missing-tool");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to Overview" }).click();
  await expect(page).toHaveURL("/");
});
