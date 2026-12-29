import { expect, test } from "@playwright/test";

test("applies light, dark, and system appearance and persists only the preference", async ({
  page,
  context,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Appearance" });
  const root = page.locator("html");

  await expect(theme).toHaveValue("system");
  await expect(root).toHaveAttribute("data-theme", "dark");
  await theme.selectOption("light");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(theme).toHaveValue("light");
  await expect(root).toHaveAttribute("data-theme", "light");

  await theme.selectOption("dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await theme.selectOption("system");
  await expect(root).toHaveAttribute("data-theme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(root).toHaveAttribute("data-theme", "dark");
  await expect(theme).toHaveValue("system");

  expect(
    await page.evaluate(() => ({
      local: Object.entries(localStorage),
      session: Object.keys(sessionStorage),
    })),
  ).toEqual({ local: [["devlab-theme", "system"]], session: [] });
  expect(await context.cookies()).toEqual([]);
});

test("supports keyboard navigation, focus return, and desktop resize from the drawer", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = page.getByRole("button", { name: "Open navigation" });
  const drawer = page.getByRole("dialog", { name: "Navigation" });

  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();

  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveCSS("animation-name", "none");
  const close = drawer.getByRole("button", { name: "Close navigation" });
  const overview = drawer.getByRole("link", { name: "Overview" });
  await expect(close).toBeFocused();
  for (const link of await drawer.locator("a, summary").all()) {
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
  }
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press("Enter");
  await overview.press("Enter");
  await expect(drawer).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.press("Enter");
  await expect(drawer).toBeVisible();
  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(drawer).toBeHidden();
  await expect(
    page.getByRole("navigation", { name: "Workspace" }),
  ).toBeVisible();
});

test("fits the supported viewport widths with Overview and released tools in desktop navigation", async ({
  page,
}) => {
  await page.goto("/");
  for (const width of [360, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }

  const navigation = page.getByRole("navigation", { name: "Workspace" });
  await expect(
    navigation.getByRole("link", { name: "Glassmorphism Generator" }),
  ).toHaveAttribute("href", "/tools/glassmorphism");
  await expect(
    navigation.getByRole("link", { name: "Overview" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeHidden();
});

test("meets text and control contrast targets in both themes", async ({
  page,
}) => {
  await page.goto("/");
  const theme = page.getByRole("combobox", { name: "Appearance" });

  for (const [mode, background] of [
    ["light", "rgb(248, 250, 252)"],
    ["dark", "rgb(16, 18, 22)"],
  ]) {
    await theme.selectOption(mode);
    await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
    await expect(page.locator("body")).toHaveCSS(
      "background-color",
      background,
    );

    const ratios = await page.evaluate(() => {
      const sample = document.createElement("span");
      document.body.append(sample);
      const luminance = (name: string) => {
        sample.style.color = `var(${name})`;
        const channels = getComputedStyle(sample)
          .color.match(/\d+/g)!
          .map((channel) => {
            const value = Number(channel) / 255;
            return value <= 0.04045
              ? value / 12.92
              : ((value + 0.055) / 1.055) ** 2.4;
          });
        return (
          0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
        );
      };
      const contrast = (first: string, second: string) => {
        const a = luminance(first);
        const b = luminance(second);
        return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
      };

      const results = {
        text: contrast("--foreground", "--background"),
        muted: contrast("--foreground-muted", "--surface"),
        action: contrast("--action-text", "--action"),
        control: contrast("--control-border", "--surface"),
        focus: contrast("--accent", "--surface"),
      };
      sample.remove();
      return results;
    });

    expect(ratios.text).toBeGreaterThanOrEqual(4.5);
    expect(ratios.muted).toBeGreaterThanOrEqual(4.5);
    expect(ratios.action).toBeGreaterThanOrEqual(4.5);
    expect(ratios.control).toBeGreaterThanOrEqual(3);
    expect(ratios.focus).toBeGreaterThanOrEqual(3);
  }
});

test("keeps the prototype panel layout across tool routes", async ({
  page,
}) => {
  for (const route of ["glassmorphism", "json-formatter", "regex"]) {
    await page.goto("/tools/" + route);
    const panels = page.locator("main .tool-panel");
    for (const width of [
      360, 390, 430, 600, 768, 820, 1024, 1366, 1440, 1920,
    ]) {
      await page.setViewportSize({ width, height: 900 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      const first = route === "regex" ? 1 : 0;
      const a = (await panels.nth(first).boundingBox())!;
      const b = (await panels.nth(first + 1).boundingBox())!;
      if (width < 768) expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
      else {
        expect(b.y).toBe(a.y);
        if (route === "glassmorphism") expect(b.x + b.width).toBeLessThan(a.x);
        else expect(a.x + a.width).toBeLessThan(b.x);
      }
      if (width === 1440) {
        expect((await page.locator("h1").boundingBox())!.x).toBe(264);
        await expect(page.locator("h1")).toHaveCSS("font-size", "32px");
      }
    }
  }
});

test("overview matches the responsive library and filters released tools", async ({
  page,
}) => {
  await page.goto("/");
  const library = page.getByRole("region", { name: "Tool library" });
  const cards = library.getByRole("link");
  await expect(
    page.getByRole("heading", { name: "Build. Experiment. Simplify." }),
  ).toBeVisible();
  await expect(cards).toHaveCount(3);
  for (const width of [360, 650, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const first = await cards.first().boundingBox();
    const last = await cards.last().boundingBox();
    expect(first!.y === last!.y).toBe(width >= 768);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
  await library.getByRole("button", { name: "Logic" }).click();
  await expect(cards).toHaveCount(1);
  await expect(cards).toHaveAttribute("href", "/tools/regex");
  await expect(library.getByRole("status")).toHaveText("1 tool");
  await library.getByRole("button", { name: "All tools" }).click();
  await expect(cards).toHaveCount(3);
  await page.keyboard.press("Control+k");
  const search = page.getByRole("searchbox");
  await expect(search).toBeFocused();
  await search.fill("missing");
  await page.getByRole("button", { name: "Clear search" }).click();
  await search.fill("UI & Design");
  await expect(page.getByRole("dialog").getByRole("link")).toHaveAttribute(
    "href",
    "/tools/glassmorphism",
  );
});
