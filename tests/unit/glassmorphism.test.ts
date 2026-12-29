import { expect, test } from "vitest";
import {
  defaultSettings,
  glassDeclarations,
  isHexColor,
} from "@/modules/ui-design/glassmorphism/styles";
import { serializeRule } from "@/shared/lib/css/serialize-rule";

test("serializes valid defaults in a deterministic order", () => {
  expect(serializeRule(".glass", glassDeclarations(defaultSettings))).toBe(
    [
      ".glass {",
      "  background: rgba(255, 255, 255, 0.2);",
      "  backdrop-filter: blur(16px);",
      "  -webkit-backdrop-filter: blur(16px);",
      "  border: 1px solid rgba(255, 255, 255, 0.35);",
      "  border-radius: 24px;",
      "  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.15);",
      "}",
    ].join("\n"),
  );
});

test("converts HEX channels, preserves opacity zero, and disables shadow", () => {
  expect(isHexColor("#123abc")).toBe(true);
  expect(isHexColor("#abc")).toBe(false);
  expect(isHexColor("#123abc00")).toBe(false);

  const declarations = Object.fromEntries(
    glassDeclarations({
      ...defaultSettings,
      tint: "#123abc",
      opacity: 0,
      blur: 0,
      shadow: false,
    }),
  );

  expect(declarations.background).toBe("rgba(18, 58, 188, 0)");
  expect(declarations["backdrop-filter"]).toBe("blur(0px)");
  expect(declarations["box-shadow"]).toBe("none");
});
