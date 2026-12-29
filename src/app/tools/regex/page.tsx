import type { Metadata } from "next";
import { regexPlayground } from "@/modules/logic/regex/metadata";
import { RegexPlayground } from "@/modules/logic/regex/playground";
import { toolCategories } from "@/shared/types/tool";

export const metadata: Metadata = {
  title: `${regexPlayground.name} | DevLab`,
  description: regexPlayground.description,
};

export default function RegexPage() {
  return (
    <article className="space-y-5">
      <header className="space-y-1">
        <p className="text-sm text-foreground-muted">
          {toolCategories[regexPlayground.category]}
        </p>
        <h1 className="text-2xl font-semibold">{regexPlayground.name}</h1>
        <p className="text-foreground-muted">{regexPlayground.description}</p>
      </header>
      <RegexPlayground />
    </article>
  );
}
