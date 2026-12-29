import { expect, test } from "vitest";
import {
  executeRegex,
  maxResultBytes,
} from "@/modules/logic/regex/execute-regex";

test("uses global, single-match, and sticky JavaScript semantics", () => {
  const request = { pattern: "[0-9]+", text: "a12 b34", flags: "g" };
  expect(executeRegex(request)).toMatchObject({
    matches: [
      { value: "12", start: 1, end: 3 },
      { value: "34", start: 5, end: 7 },
    ],
    truncated: false,
  });
  expect(executeRegex({ ...request, flags: "" })).toMatchObject({
    matches: [{ value: "12", start: 1, end: 3 }],
  });
  expect(executeRegex({ pattern: "a", text: "ba", flags: "y" })).toEqual({
    matches: [],
    truncated: false,
  });
});

test("keeps unmatched captures distinct from matched empty strings", () => {
  expect(
    executeRegex({
      pattern: "(?<missing>z)?(?<empty>)([a-z]+)",
      text: "abc",
      flags: "g",
    }),
  ).toMatchObject({
    matches: [
      {
        value: "abc",
        groups: [null, "", "abc"],
        named: [
          ["missing", null],
          ["empty", ""],
        ],
      },
    ],
  });
});

test("advances zero-width matches by UTF-16 unit or Unicode code point", () => {
  const request = { pattern: "(?:)", text: "😀", flags: "g" };
  expect(executeRegex(request)).toMatchObject({
    matches: [
      { start: 0, end: 0 },
      { start: 1, end: 1 },
      { start: 2, end: 2 },
    ],
  });
  expect(executeRegex({ ...request, flags: "gu" })).toMatchObject({
    matches: [
      { start: 0, end: 0 },
      { start: 2, end: 2 },
    ],
  });
  expect(executeRegex({ pattern: "^$", text: "", flags: "g" })).toMatchObject({
    matches: [{ value: "", start: 0, end: 0 }],
  });
});

test("reports invalid source, unsupported flags and input limits", () => {
  expect(executeRegex({ pattern: "(", text: "", flags: "g" })).toMatchObject({
    invalidPattern: true,
  });
  for (const flags of ["gg", "d", "v"]) {
    expect(executeRegex({ pattern: "a", text: "a", flags })).toMatchObject({
      error: expect.any(String),
    });
  }
  expect(
    executeRegex({ pattern: "a".repeat(2001), text: "", flags: "" }),
  ).toMatchObject({
    error: expect.stringContaining("2,000"),
  });
  expect(
    executeRegex({ pattern: "a", text: "a".repeat(100001), flags: "" }),
  ).toMatchObject({
    error: expect.stringContaining("100,000"),
  });
});

test("truncates only when a result is omitted and respects the full serialized byte limit", () => {
  const request = { pattern: "a", text: "a".repeat(1000), flags: "g" };
  expect(executeRegex(request)).toMatchObject({
    matches: expect.any(Array),
    truncated: false,
  });
  const capped = executeRegex({ ...request, text: request.text + "a" });
  expect(capped).toMatchObject({ truncated: true });
  if ("matches" in capped) expect(capped.matches).toHaveLength(1000);

  const large = executeRegex({
    pattern: "(?=(é{2000}))é",
    text: "é".repeat(3000),
    flags: "g",
  });
  expect(large).toMatchObject({ truncated: true });
  if ("matches" in large) expect(large.matches.length).toBeGreaterThan(0);
  expect(
    new TextEncoder().encode(JSON.stringify(large)).length,
  ).toBeLessThanOrEqual(maxResultBytes);
});
