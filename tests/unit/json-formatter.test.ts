import { expect, test } from "vitest";
import {
  maxJsonBytes,
  processJson,
  type JsonAction,
} from "@/modules/data/json-formatter/format-json";

function run(source: string, action: JsonAction = "minify") {
  return processJson({ source, action, indentation: "2" });
}

test("preserves raw keys, strings, numbers and order while detecting decoded duplicates", () => {
  const input = String.raw`{ "\u0069d": 9007199254740993, "id": -0.00e+500, "x": "a b\/\ud800", "items": [{ "id": 2 }] }`;
  expect(run(input)).toEqual({
    output: String.raw`{"\u0069d":9007199254740993,"id":-0.00e+500,"x":"a b\/\ud800","items":[{"id":2}]}`,
    duplicateKeys: true,
  });
  expect(run('{"a":1,"nested":{"a":2},"b":{"a":3}}')).toMatchObject({
    duplicateKeys: false,
  });
  expect(run('{"__proto__":1,"__proto__":2}')).toMatchObject({
    duplicateKeys: true,
  });
});

test("formats containers without trailing commas and accepts primitive roots", () => {
  expect(run('{"a":[1,{}],"b":[]}', "format")).toEqual({
    output: '{\n  "a": [\n    1,\n    {}\n  ],\n  "b": []\n}',
    duplicateKeys: false,
  });
  for (const primitive of ["null", "42", "true", '"hello"']) {
    expect(run(primitive, "validate")).toEqual({
      output: "",
      duplicateKeys: false,
    });
  }
});

test("rejects non-JSON grammar with the first unexpected offset", () => {
  for (const invalid of [
    "[1,]",
    '{"a":0,}',
    "{'a':0}",
    "/* x */ 0",
    "01",
    "NaN",
    "Infinity",
    "1.",
    "00",
    "1e+",
    "true false",
    '"a\nb"',
    String.raw`"\q"`,
    String.raw`"\u12q4"`,
    "\u00a00",
  ]) {
    expect(run(invalid)).toMatchObject({
      error: expect.any(String),
      offset: expect.any(Number),
    });
  }
  expect(run("{\n  x: 1\n}")).toMatchObject({ offset: 4 });
  expect(run(" \r\n\t")).toEqual({ error: "Enter JSON to continue." });
});

test("bounds depth and UTF-8 bytes with exact limits accepted", () => {
  expect(run("[".repeat(256) + "0" + "]".repeat(256), "validate")).toEqual({
    output: "",
    duplicateKeys: false,
  });
  expect(
    run("[".repeat(257) + "0" + "]".repeat(257), "validate"),
  ).toMatchObject({ error: "Nesting exceeds 256 levels.", offset: 256 });
  const max = '"' + "é".repeat((maxJsonBytes - 2) / 2) + '"';
  expect(run(max, "validate")).toEqual({ output: "", duplicateKeys: false });
  expect(run(max + " ", "validate")).toEqual({
    error: "Input exceeds the 1 MiB UTF-8 limit.",
  });
});
