import type { ToolMetadata } from "@/shared/types/tool";

export const jsonFormatter = {
  id: "json-formatter",
  href: "/tools/json-formatter",
  name: "JSON Formatter",
  description:
    "Format, minify, and validate JSON without losing the original data.",
  category: "data",
  type: "utility",
  tags: ["json", "format", "minify", "validate"],
  icon: "braces",
  status: "stable",
} as const satisfies ToolMetadata;
