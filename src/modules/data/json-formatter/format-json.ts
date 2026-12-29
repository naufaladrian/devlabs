export const maxJsonBytes = 1024 * 1024;
const maxDepth = 256;

export const indentOptions = {
  "2": "  ",
  "4": "    ",
  tab: "\t",
} as const;

export type Indentation = keyof typeof indentOptions;
export type JsonAction = "format" | "minify" | "validate";
export type JsonRequest = {
  source: string;
  action: JsonAction;
  indentation: Indentation;
};
export type JsonResult =
  | { output: string; duplicateKeys: boolean }
  | { error: string; offset?: number };

class JsonError extends Error {
  constructor(
    message: string,
    readonly offset: number,
  ) {
    super(message);
  }
}

export function processJson({
  source,
  action,
  indentation,
}: JsonRequest): JsonResult {
  if (
    source.length > maxJsonBytes ||
    new TextEncoder().encode(source).length > maxJsonBytes
  ) {
    return { error: "Input exceeds the 1 MiB UTF-8 limit." };
  }

  const whitespace = /[ \t\r\n]*/y;
  const atom = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null/y;
  const hex = /[\da-fA-F]{4}/y;
  const parts: string[] = [];
  const pretty = action === "format";
  const indentationByDepth = pretty
    ? Array.from(
        { length: maxDepth + 1 },
        (_, depth) => "\n" + indentOptions[indentation].repeat(depth),
      )
    : [];
  let offset = 0;
  let duplicateKeys = false;

  function fail(message: string): never {
    throw new JsonError(message, offset);
  }

  function skipWhitespace() {
    whitespace.lastIndex = offset;
    whitespace.test(source);
    offset = whitespace.lastIndex;
  }

  function write(text: string) {
    if (action !== "validate") parts.push(text);
  }

  function readPunctuation(char: string, output = char) {
    if (source[offset] !== char) fail(`Expected "${char}".`);
    offset += 1;
    write(output);
    skipWhitespace();
  }

  function readString() {
    offset += 1;
    while (offset < source.length) {
      const char = source[offset];
      if (char === '"') {
        offset += 1;
        return;
      }
      if (source.charCodeAt(offset) < 0x20)
        fail("Unescaped control character in string.");
      if (char === "\\") {
        offset += 1;
        const escaped = source[offset];
        if (escaped === "u") {
          hex.lastIndex = offset + 1;
          if (!hex.test(source))
            fail("Expected four hexadecimal digits after \\u.");
          offset = hex.lastIndex;
          continue;
        }
        if (escaped === undefined || !'"\\/bfnrt'.includes(escaped))
          fail("Invalid string escape.");
      }
      offset += 1;
    }
    fail("Unterminated string.");
  }

  function readValue(depth: number) {
    const char = source[offset];
    if (char === "{" || char === "[") {
      readContainer(depth + 1, char);
      return;
    }

    const start = offset;
    if (char === '"') {
      readString();
    } else {
      atom.lastIndex = offset;
      if (!atom.test(source)) fail("Expected a JSON value.");
      offset = atom.lastIndex;
    }
    if (action !== "validate") write(source.slice(start, offset));
    skipWhitespace();
  }

  function readContainer(depth: number, open: "{" | "[") {
    if (depth > maxDepth) fail("Nesting exceeds 256 levels.");
    const closing = open === "{" ? "}" : "]";
    const keys = open === "{" ? new Set<string>() : null;

    readPunctuation(open);
    if (source[offset] === closing) {
      readPunctuation(closing);
      return;
    }

    while (true) {
      if (pretty) write(indentationByDepth[depth]);
      if (keys) {
        if (source[offset] !== '"')
          fail("Expected a double-quoted property name.");
        const start = offset;
        readString();
        const rawKey = source.slice(start, offset);
        const decodedKey: string = JSON.parse(rawKey);
        if (keys.has(decodedKey)) duplicateKeys = true;
        keys.add(decodedKey);
        write(rawKey);
        skipWhitespace();
        readPunctuation(":", pretty ? ": " : ":");
      }

      readValue(depth);
      if (source[offset] === closing) break;
      readPunctuation(",");
    }

    if (pretty) write(indentationByDepth[depth - 1]);
    readPunctuation(closing);
  }

  try {
    skipWhitespace();
    if (offset === source.length) return { error: "Enter JSON to continue." };
    readValue(0);
    if (offset !== source.length)
      fail("Unexpected content after the JSON value.");

    return { output: parts.join(""), duplicateKeys };
  } catch (error) {
    if (error instanceof JsonError)
      return { error: error.message, offset: error.offset };
    throw error;
  }
}
