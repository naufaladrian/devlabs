import { expect, test } from "@playwright/test";

const path = "/tools/glassmorphism";

test("opens from Overview and synchronizes preview, valid fields and generated CSS", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Glassmorphism Generator/ })
    .click();
  await expect(page).toHaveURL(path);
  await expect(page).toHaveTitle("Glassmorphism Generator | DevLab");

  const sample = page
    .getByRole("region", { name: "Live preview" })
    .getByText("Frosted glass", { exact: true })
    .locator("..");
  const stage = sample.locator("..");
  const output = page
    .getByRole("region", { name: "Generated CSS" })
    .locator("pre");
  const backgroundOutput = page
    .getByRole("region", { name: "Background CSS" })
    .locator("pre");
  const defaults = await output.textContent();
  const aurora = await stage.evaluate(
    (element) => getComputedStyle(element).background,
  );
  await expect(output).toContainText("backdrop-filter: blur(16px)");
  await expect(sample).toHaveCSS("backdrop-filter", "blur(16px)");

  await page.getByLabel("Background", { exact: true }).selectOption("Ocean");
  await expect(backgroundOutput).toContainText(".glass-background");
  await expect(backgroundOutput).toContainText("#3883a2");
  expect(
    await stage.evaluate((element) => getComputedStyle(element).background),
  ).not.toBe(aurora);
  await expect(output).toHaveText(defaults!, { useInnerText: true });

  const blur = page.getByRole("spinbutton", {
    name: "Backdrop blur in pixels",
  });
  await blur.fill("99");
  await blur.press("Tab");
  await expect(blur).toHaveValue("40");
  await expect(page.getByRole("slider", { name: "Backdrop blur" })).toHaveValue(
    "40",
  );
  await page.getByRole("slider", { name: "Backdrop blur" }).press("Home");
  await expect(blur).toHaveValue("0");
  await page
    .getByRole("spinbutton", { name: "Opacity in percent", exact: true })
    .fill("0");
  await expect(output).toContainText("rgba(255, 255, 255, 0)");
  await expect(sample).toHaveCSS("backdrop-filter", "blur(0px)");

  const tint = page.getByRole("textbox", { name: "Tint color", exact: true });
  await tint.fill("#xx");
  await expect(
    page.getByText("Enter a # followed by six hexadecimal digits."),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Copy CSS", exact: true }),
  ).toBeDisabled();
  await expect(output).toContainText("rgba(255, 255, 255, 0)");
  await tint.fill("#112233");
  await expect(output).toContainText("rgba(17, 34, 51, 0)");
  await expect(
    page.getByRole("button", { name: "Copy CSS", exact: true }),
  ).toBeEnabled();

  await page.getByRole("checkbox", { name: "Drop shadow" }).uncheck();
  await expect(output).toContainText("box-shadow: none");
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(output).toHaveText(defaults!, { useInnerText: true });
  await expect(page.getByLabel("Background", { exact: true })).toHaveValue(
    "Aurora",
  );
  await expect(tint).toHaveValue("#FFFFFF");
  await expect(blur).toHaveValue("16");
  await expect(
    page.getByRole("checkbox", { name: "Drop shadow" }),
  ).toBeChecked();
});

test("copies the exact displayed CSS and reports denied clipboard access", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto(path);
  const output = page
    .getByRole("region", { name: "Generated CSS" })
    .locator("pre");
  const copy = page.getByRole("button", { name: "Copy CSS", exact: true });
  await copy.click();
  await expect(page.getByText("CSS copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await output.textContent(),
  );

  const background = page.getByRole("region", { name: "Background CSS" });
  await background.getByRole("button", { name: "Copy background" }).click();
  await expect(background.getByText("CSS copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await background.locator("pre").textContent(),
  );

  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new DOMException("Access denied", "NotAllowedError");
    };
  });
  await copy.click();
  await expect(
    page.getByText("Could not copy CSS.", { exact: false }),
  ).toBeVisible();
});

test("shows the fallback and keeps the preview first on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (property: string, value?: string) => {
      if (property.endsWith("backdrop-filter")) return false;
      return value === undefined
        ? supports(property)
        : supports(property, value);
    };
  });

  await page.goto(path);
  const preview = page.getByRole("region", { name: "Live preview" });
  const settings = page.getByRole("region", { name: "Surface settings" });
  await expect(
    preview.getByText(
      "This browser displays the translucent tint without backdrop blur.",
    ),
  ).toBeVisible();
  await expect(
    preview.getByText("Frosted glass", { exact: true }).locator(".."),
  ).toHaveCSS("background-color", "rgba(255, 255, 255, 0.2)");
  expect((await preview.boundingBox())!.y).toBeLessThan(
    (await settings.boundingBox())!.y,
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});
