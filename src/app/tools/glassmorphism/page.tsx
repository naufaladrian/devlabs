import type { Metadata } from "next";
import { GlassmorphismGenerator } from "@/modules/ui-design/glassmorphism/generator";
import { glassmorphism } from "@/modules/ui-design/glassmorphism/metadata";
import { ToolHeading } from "@/shared/components/layout/tool-heading";

export const metadata: Metadata = {
  title: `${glassmorphism.name} | DevLab`,
  description: glassmorphism.description,
};

export default function GlassmorphismPage() {
  return (
    <article>
      <ToolHeading tool={glassmorphism} />
      <GlassmorphismGenerator />
    </article>
  );
}
