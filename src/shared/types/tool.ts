export const toolCategories = {
  "ui-design": "UI & Design",
  data: "Data",
  logic: "Logic",
} as const;

export type ToolCategory = keyof typeof toolCategories;

export interface ToolMetadata {
  id: string;
  href: `/tools/${string}`;
  name: string;
  description: string;
  category: ToolCategory;
  type: "generator" | "utility" | "playground";
  tags: readonly string[];
  icon: string;
  status: "stable" | "beta" | "experimental";
}
