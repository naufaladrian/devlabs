import { expect, test } from "@playwright/test";

const route = "/tools/regex";

test("runs prototype presets automatically, highlights matches and copies raw source", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /Regex Playground/ })
    .click();
  await expect(page).toHaveURL(route);
  await expect(page).toHaveTitle("Regex Playground | DevLab");

  const example = page.getByRole("combobox", { name: "Example" });
  await expect(example.locator("option")).toHaveText([
    "Choose a preset…",
    "Numbers",
    "Email addresses",
    "Phone numbers",
    "Web URLs",
    "ISO dates",
  ]);
  await example.selectOption("numbers");
  await expect(page.getByText("Found 2 matches.")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Test text" }).locator("mark"),
  ).toHaveText(["123", "456"]);

  await page.getByRole("button", { name: "Copy Pattern" }).click();
  await expect(page.getByText("Pattern copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    String.raw`\b[0-9]+\b`,
  );

  await example.selectOption("date");
  await expect(page.getByText("Group year").first()).toBeVisible();
  await expect(page.getByText('"2026"', { exact: true }).first()).toBeVisible();
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(
    page.getByRole("textbox", { name: "Pattern", exact: true }),
  ).toHaveValue("");
  await expect(page.getByRole("textbox", { name: "Test text" })).toBeEmpty();
  await expect(
    page.getByRole("checkbox", { name: /g — global/ }),
  ).toBeChecked();
  await expect(page.getByRole("list", { name: "Match details" })).toBeHidden();
});

test("supports manual runs, offsets, captures, zero-length markers, errors and result paging", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(route);
  const input = page.getByRole("textbox", { name: "Pattern", exact: true });
  const text = page.getByRole("textbox", { name: "Test text" });
  const global = page.getByRole("checkbox", { name: /g — global/ });
  const sticky = page.getByRole("checkbox", { name: /y — sticky/ });
  const results = page.getByRole("region", { name: "Match results" });
  const run = page.getByRole("button", { name: "Run Regex" });

  await run.click();
  await expect(results.getByRole("alert")).toHaveText(
    "Enter a pattern to run.",
  );
  await input.fill("[0-9]+");
  await text.fill("a12 b34");
  await run.click();
  await expect(
    results.getByRole("heading", { name: "Match 1 · [1, 3)" }),
  ).toBeVisible();
  await expect(
    results.getByRole("heading", { name: "Match 2 · [5, 7)" }),
  ).toBeVisible();
  await global.uncheck();
  await expect(results.getByText("Found 1 match.")).toBeVisible();

  await input.fill("(?<word>[a-z]+)(z)?()");
  await text.fill("abc");
  await expect(results.getByText("Group word")).toBeVisible();
  await expect(results.getByText("unmatched")).toBeVisible();
  await expect(results.getByText('""', { exact: true })).toBeVisible();

  await input.fill("(");
  await expect(results.getByRole("alert")).toBeVisible();
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await input.fill("a");
  await text.fill("ba");
  await sticky.check();
  await expect(results.getByText("No matches.")).toBeVisible();

  await sticky.uncheck();
  await global.check();
  await input.fill("(?=a)");
  await text.fill("aa");
  await expect(results.getByText("Found 2 matches.")).toBeVisible();
  await expect(
    text.getByRole("img", { name: "Zero-length match" }),
  ).toHaveCount(2);
  await input.fill("^$");
  await text.fill("");
  await expect(
    results.getByRole("heading", { name: "Match 1 · [0, 0)" }),
  ).toBeVisible();
  await input.fill("a");
  await text.fill("a".repeat(1001));
  await expect(
    results.getByText("Partial results.", { exact: false }),
  ).toBeVisible();
  await expect(results.getByRole("listitem")).toHaveCount(50);
  await results.getByRole("button", { name: "Show more matches" }).click();
  await expect(results.getByRole("listitem")).toHaveCount(100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );
});

test("separates startup and execution deadlines, ignores stale work and allows retry", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Native = Worker;
    let sequence = 0;
    window.Worker = class extends Native {
      private readonly sequence = ++sequence;

      constructor(url: string | URL, options?: WorkerOptions) {
        super(url, options);
        if (this.sequence === 1) {
          this.addEventListener("message", (event) =>
            event.stopImmediatePropagation(),
          );
        }
      }

      override postMessage(message: unknown) {
        if (this.sequence === 2) return;
        if (this.sequence === 3) {
          // Simulate a reply queued just before the worker was canceled.
          setTimeout(
            () =>
              this.dispatchEvent(
                new MessageEvent("message", {
                  data: {
                    matches: [
                      {
                        value: "stale",
                        start: 0,
                        end: 5,
                        groups: [],
                        named: [],
                      },
                    ],
                    truncated: false,
                  },
                }),
              ),
            120,
          );
          return;
        }
        super.postMessage(message);
      }
    };
  });

  await page.goto(route);
  const input = page.getByRole("textbox", { name: "Pattern", exact: true });
  const text = page.getByRole("textbox", { name: "Test text" });
  const results = page.getByRole("region", { name: "Match results" });
  const run = page.getByRole("button", { name: "Run Regex" });

  await input.fill("a");
  await expect(results.getByRole("alert")).toContainText(
    "did not start within 3 seconds",
  );
  await run.click();
  await expect(results.getByRole("alert")).toContainText(
    "timed out after 500 ms",
  );
  await run.click();
  await expect(results.getByText("Running regex…")).toBeVisible();
  await text.fill("a");
  await expect(results.getByText("Found 1 match.")).toBeVisible();
  await expect(results.getByText("stale")).toBeHidden();
});
