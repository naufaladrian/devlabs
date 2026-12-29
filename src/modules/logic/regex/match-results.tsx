import { Button } from "@/shared/components/ui/button";
import type { Capture, RegexMatch } from "./execute-regex";

export function MatchResults({
  matches,
  shown,
  showMore,
}: {
  matches: readonly RegexMatch[];
  shown: number;
  showMore: () => void;
}) {
  return (
    <>
      <ol
        className="max-h-[28rem] space-y-2 overflow-y-auto"
        aria-label="Match details"
      >
        {matches.slice(0, shown).map((match, index) => {
          const captures: [string, Capture][] = [
            ...match.groups.map((value, number): [string, Capture] => [
              String(number + 1),
              value,
            ]),
            ...match.named,
          ];
          return (
            <li
              key={index}
              className="space-y-1 rounded-sm border border-border bg-surface-muted p-3"
            >
              <h3 className="font-semibold">
                Match {index + 1} · [{match.start}, {match.end})
              </h3>
              <code className="block whitespace-pre-wrap wrap-anywhere">
                {match.value || "∅ (zero-length match)"}
              </code>
              {captures.length > 0 && (
                <dl className="space-y-1 text-sm">
                  {captures.map(([name, value]) => (
                    <div
                      key={name}
                      className="flex flex-wrap items-baseline gap-x-2"
                    >
                      <dt>Group {name}</dt>
                      <dd className="max-w-full font-mono wrap-anywhere">
                        {value === null ? "unmatched" : JSON.stringify(value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          );
        })}
      </ol>
      {shown < matches.length && (
        <Button variant="secondary" onClick={showMore}>
          Show more matches
        </Button>
      )}
    </>
  );
}
