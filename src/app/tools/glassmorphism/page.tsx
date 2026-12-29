import type { Metadata } from "next";
import { GlassmorphismGenerator } from "@/modules/ui-design/glassmorphism/generator";
import { glassmorphism } from "@/modules/ui-design/glassmorphism/metadata";
import { toolCategories } from "@/shared/types/tool";

export const metadata: Metadata = {
  title: `${glassmorphism.name} | DevLab`,
  description: glassmorphism.description,
};

export default function GlassmorphismPage() {
  return (
    <article className="space-y-5">
      <header className="space-y-1">
        <p className="text-sm text-foreground-muted">
          {toolCategories[glassmorphism.category]}
        </p>
        <h1 className="text-2xl font-semibold">{glassmorphism.name}</h1>
        <p className="text-foreground-muted">{glassmorphism.description}</p>
      </header>
      <GlassmorphismGenerator />
    </article>
  );
}
