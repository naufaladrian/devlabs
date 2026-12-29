import type { ToolMetadata } from "@/shared/types/tool";

export const regexPlayground = {
  id: "regex-playground",
  href: "/tools/regex",
  name: "Regex Playground",
  description:
    "Test regular expressions and inspect matches and capture groups.",
  category: "logic",
  type: "playground",
  tags: ["regex", "regexp", "match", "javascript"],
  icon: "regex",
  status: "stable",
} as const satisfies ToolMetadata;
