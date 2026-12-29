import type { ToolMetadata } from "@/shared/types/tool";

export const glassmorphism = {
  id: "glassmorphism",
  href: "/tools/glassmorphism",
  name: "Glassmorphism Generator",
  description:
    "Create frosted glass surfaces and copy the CSS for your next interface.",
  category: "ui-design",
  type: "generator",
  tags: ["css", "blur", "backdrop", "glass"],
  icon: "layers",
  status: "stable",
} as const satisfies ToolMetadata;
