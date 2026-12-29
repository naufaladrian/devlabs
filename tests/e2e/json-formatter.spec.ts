import { expect, test } from "@playwright/test";

const path = "/tools/json-formatter";

test("formats, minifies, validates and clears stale output on edits and reset", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page
    .getByRole("main")
    .getByRole("link", { name: /JSON Formatter/ })
    .click();
  await expect(page).toHaveURL(path);
  await expect(page).toHaveTitle("JSON Formatter | DevLab");

  const input = page.getByRole("textbox", { name: "Input JSON" });
  const output = page.getByRole("textbox", { name: "Output JSON" });
  const format = page.getByRole("button", { name: "Format JSON" });
  const minify = page.getByRole("button", { name: "Minify JSON" });
  const validate = page.getByRole("button", { name: "Validate JSON" });
  const copy = page.getByRole("button", { name: "Copy Output" });
  const indent = page.getByLabel("Indent", { exact: true });

  await format.click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Enter JSON to continue.",
  );
  await page.getByRole("button", { name: "Load Example" }).click();
  await expect(input).toContainText('"name": "DevLab"');

  await input.fill('{"id":9007199254740993,"id":2,"value":"a b"}');
  await indent.selectOption("4");
  await format.click();
  await expect(
    page.getByText("Duplicate property names", { exact: false }),
  ).toBeVisible();
  await expect(output).toContainText("9007199254740993");
  await expect(output).toHaveAttribute("aria-readonly", "true");
  await copy.click();
  await expect(page.getByText("Output copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    '{\n    "id": 9007199254740993,\n    "id": 2,\n    "value": "a b"\n}',
  );

  await indent.selectOption("tab");
  await expect(copy).toBeDisabled();
  await format.click();
  await expect(copy).toBeEnabled();
  await copy.click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    '\n\t"id"',
  );

  await input.fill('{   "value": "a b" }');
  await expect(copy).toBeDisabled();
  await minify.click();
  await expect(output).toHaveText('{"value":"a b"}');

  await input.fill('{"a": 1,}');
  await validate.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Line 1, column 9.",
  );
  await expect(copy).toBeDisabled();

  await input.fill("null");
  await validate.click();
  await expect(page.getByText("Valid JSON.")).toBeVisible();
  await expect(copy).toBeDisabled();

  await page.getByRole("button", { name: "Reset" }).click();
  await expect(input).toBeEmpty();
  await expect(output).toBeEmpty();
  await expect(indent).toHaveValue("2");
  await expect(copy).toBeDisabled();
});

test("keeps highlighting for large output and reports limit errors in the worker", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto(path);
  const input = page.getByRole("textbox", { name: "Input JSON" });
  const format = page.getByRole("button", { name: "Format JSON" });
  const validate = page.getByRole("button", { name: "Validate JSON" });

  await input.fill(
    JSON.stringify({ list: Array.from({ length: 9000 }, () => 123) }),
  );
  await format.click();
  await expect(page.getByText("JSON formatted.")).toBeVisible();
  const output = page.getByRole("textbox", { name: "Output JSON" });
  await expect(output.locator(".cm-line span").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    360,
  );

  await input.fill("[".repeat(257) + "0" + "]".repeat(257));
  await validate.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Nesting exceeds 256 levels.",
  );

  await input.fill('"' + "é".repeat(524288) + '"');
  await validate.click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Input exceeds the 1 MiB UTF-8 limit.",
  );
});

test("terminates timed-out and superseded jobs and handles clipboard failure", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const Native = Worker;
    let requests = 0;
    window.Worker = class extends Native {
      override postMessage(message: unknown) {
        if (++requests > 1) super.postMessage(message);
      }
    };
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async () => {
          throw new DOMException("Denied", "NotAllowedError");
        },
      },
    });
  });
  await page.goto(path);
  const input = page.getByRole("textbox", { name: "Input JSON" });
  const format = page.getByRole("button", { name: "Format JSON" });
  await input.fill('{"a":1}');
  await format.click();
  await expect(page.getByText("Processing…")).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "JSON processing timed out after 3 seconds.",
  );

  await format.click();
  await input.fill('{"b":2}');
  await format.click();
  await expect(
    page.getByRole("textbox", { name: "Output JSON" }),
  ).toContainText('"b": 2');
  await page.getByRole("button", { name: "Copy Output" }).click();
  await expect(
    page.getByText("Could not copy output.", { exact: false }),
  ).toBeVisible();
});
