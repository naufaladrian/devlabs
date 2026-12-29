import type { Metadata } from "next";
import { regexPlayground } from "@/modules/logic/regex/metadata";
import { RegexPlayground } from "@/modules/logic/regex/playground";
import { ToolHeading } from "@/shared/components/layout/tool-heading";

export const metadata: Metadata = {
  title: `${regexPlayground.name} | DevLab`,
  description: regexPlayground.description,
};

export default function RegexPage() {
  return (
    <article>
      <ToolHeading tool={regexPlayground} />
      <RegexPlayground />
    </article>
  );
}
