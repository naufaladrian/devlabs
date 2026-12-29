import type { Metadata } from "next";
import { JsonFormatter } from "@/modules/data/json-formatter/formatter";
import { jsonFormatter } from "@/modules/data/json-formatter/metadata";
import { ToolHeading } from "@/shared/components/layout/tool-heading";

export const metadata: Metadata = {
  title: `${jsonFormatter.name} | DevLab`,
  description: jsonFormatter.description,
};

export default function JsonFormatterPage() {
  return (
    <article>
      <ToolHeading tool={jsonFormatter} />
      <JsonFormatter />
    </article>
  );
}
