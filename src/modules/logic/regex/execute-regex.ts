export const regexFlags = ["g", "i", "m", "s", "u", "y"] as const;
export type RegexFlag = (typeof regexFlags)[number];

export const maxPattern = 2_000;
export const maxText = 100_000;
export const maxMatches = 1_000;
export const maxResultBytes = 1_048_576;

export type RegexRequest = { pattern: string; text: string; flags: string };
export type Capture = string | null;
export type RegexMatch = {
  value: string;
  start: number;
  end: number;
  groups: Capture[];
  named: [name: string, value: Capture][];
};

export type RegexResult =
  | { matches: RegexMatch[]; truncated: boolean }
  | { error: string; invalidPattern?: boolean };

const allowed = new Set<string>(regexFlags);
const encoder = new TextEncoder();
const emptyResultBytes = encoder.encode(
  JSON.stringify({ matches: [], truncated: false }),
).length;

export function executeRegex({
  pattern,
  text,
  flags,
}: RegexRequest): RegexResult {
  if (!pattern) return { error: "Enter a pattern to run." };
  if (pattern.length > maxPattern || text.length > maxText) {
    return {
      error:
        "Use at most 2,000 pattern and 100,000 test text UTF-16 code units.",
    };
  }

  const flagList = [...flags];
  if (
    flagList.some((flag) => !allowed.has(flag)) ||
    new Set(flagList).size !== flagList.length
  ) {
    return { error: "Use each supported flag at most once." };
  }

  let expression: RegExp;
  try {
    expression = new RegExp(pattern, flags);
  } catch (error) {
    return {
      error:
        error instanceof SyntaxError
          ? error.message
          : "Could not compile the pattern.",
      invalidPattern: true,
    };
  }

  const matches: RegexMatch[] = [];
  let bytes = emptyResultBytes;
  let match: RegExpExecArray | null;

  while ((match = expression.exec(text)) !== null) {
    if (matches.length >= maxMatches) return { matches, truncated: true };

    const value = match[0];
    const groups = match.slice(1).map((capture) => capture ?? null);
    const named: RegexMatch["named"] = Object.entries(match.groups ?? {}).map(
      ([name, capture]) => [name, capture ?? null],
    );
    // Skip oversized records before allocating their serialized representation.
    const minimumBytes =
      groups.reduce(
        (total, capture) => total + (capture?.length ?? 0),
        value.length,
      ) +
      named.reduce(
        (total, [name, capture]) =>
          total + name.length + (capture?.length ?? 0),
        0,
      );
    if (bytes + minimumBytes > maxResultBytes)
      return { matches, truncated: true };

    const record: RegexMatch = {
      value,
      start: match.index,
      end: match.index + value.length,
      groups,
      named,
    };
    bytes +=
      encoder.encode(JSON.stringify(record)).length +
      (matches.length > 0 ? 1 : 0);
    if (bytes > maxResultBytes) return { matches, truncated: true };
    matches.push(record);

    if (!expression.global) break;
    if (!value.length) {
      const point = text.codePointAt(expression.lastIndex);
      expression.lastIndex +=
        expression.unicode && point !== undefined && point > 0xffff ? 2 : 1;
    }
  }

  return { matches, truncated: false };
}
