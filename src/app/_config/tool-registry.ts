import { glassmorphism } from "@/modules/ui-design/glassmorphism/metadata";
import { jsonFormatter } from "@/modules/data/json-formatter/metadata";
import type { ToolMetadata } from "@/shared/types/tool";

export const toolRegistry: readonly ToolMetadata[] = [
  glassmorphism,
  jsonFormatter,
];
