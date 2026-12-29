import type { Metadata } from "next";
import { JsonFormatter } from "@/modules/data/json-formatter/formatter";
import { jsonFormatter } from "@/modules/data/json-formatter/metadata";
import { toolCategories } from "@/shared/types/tool";

export const metadata: Metadata = {
  title: `${jsonFormatter.name} | DevLab`,
  description: jsonFormatter.description,
};

export default function JsonFormatterPage() {
  return (
    <article className="space-y-5">
      <header className="space-y-1">
        <p className="text-sm text-foreground-muted">
          {toolCategories[jsonFormatter.category]}
        </p>
        <h1 className="text-2xl font-semibold">{jsonFormatter.name}</h1>
        <p className="text-foreground-muted">{jsonFormatter.description}</p>
      </header>
      <JsonFormatter />
    </article>
  );
}
