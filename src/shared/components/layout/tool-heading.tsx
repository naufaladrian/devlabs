import { toolCategories, type ToolMetadata } from "@/shared/types/tool";

export function ToolHeading({ tool }: { tool: ToolMetadata }) {
  return (
    <header className="pt-1 mb-6">
      <p className="caption text-accent">{toolCategories[tool.category]}</p>
      <h1 className="my-2 text-[32px]/[1.12] tracking-[-1.6px] font-[650] wrap-anywhere">
        {tool.name}
      </h1>
      <p className="text-foreground-muted">{tool.description}</p>
    </header>
  );
}
