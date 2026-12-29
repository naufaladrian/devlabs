"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CodeEditor } from "@/shared/components/editor/code-editor";
import { Button } from "@/shared/components/ui/button";
import { useWorkerJob } from "@/shared/lib/workers/use-worker-job";
import {
  maxPattern,
  maxText,
  regexFlags,
  type RegexFlag,
  type RegexMatch,
  type RegexRequest,
  type RegexResult,
} from "./execute-regex";
import { matchHighlights } from "./match-highlights";
import { MatchResults } from "./match-results";
import { defaultRequest, presets } from "./presets";

const pageSize = 50;
const noMatches: RegexMatch[] = [];
const flagHelp: Record<RegexFlag, [name: string, description: string]> = {
  g: ["global", "Find every match."],
  i: ["ignore case", "Match uppercase and lowercase alike."],
  m: ["multiline", "Let ^ and $ match line boundaries."],
  s: ["dot all", "Let . match line breaks."],
  u: ["Unicode", "Treat the text as Unicode code points."],
  y: ["sticky", "Match only at the current position."],
};
const cheatsheet = [
  [".", "Any character except a line break by default"],
  [String.raw`\d · \w · \s`, "Digit, word character, or whitespace"],
  ["[a-z]", "Any letter from a to z"],
  ["^ · $", "Start or end of the input"],
  [String.raw`\b`, "A word boundary"],
  ["* · + · ?", "Zero or more, one or more, or zero or one repetition"],
  ["{2,4}", "Between two and four repetitions"],
  ["(abc) · a|b", "Capture a group, or choose between alternatives"],
  [String.raw`\.`, "A literal period"],
];

type RunState =
  | { kind: "idle" | "queued" | "running" }
  | { kind: "error"; message: string; invalidPattern?: boolean }
  | { kind: "done"; matches: RegexMatch[]; truncated: boolean };

export function RegexPlayground() {
  const [request, setRequest] = useState(defaultRequest);
  const [preset, setPreset] = useState("");
  const [state, setState] = useState<RunState>({ kind: "idle" });
  const [shown, setShown] = useState(pageSize);
  const [copied, setCopied] = useState<{ pattern: string; success: boolean }>();
  const copyAttempt = useRef(0);
  const debounce = useRef<number | undefined>(undefined);
  const { start, cancel } = useWorkerJob();
  const matches = state.kind === "done" ? state.matches : noMatches;
  const decorations = useMemo(() => matchHighlights(matches), [matches]);

  useEffect(() => () => window.clearTimeout(debounce.current), []);

  function run(next: RegexRequest) {
    window.clearTimeout(debounce.current);
    cancel();
    setShown(pageSize);

    if (!next.pattern) {
      setState({ kind: "error", message: "Enter a pattern to run." });
      return;
    }
    if (next.pattern.length > maxPattern || next.text.length > maxText) {
      setState({
        kind: "error",
        message:
          "Use at most 2,000 pattern and 100,000 test text UTF-16 code units.",
      });
      return;
    }

    setState({ kind: "running" });
    start<RegexRequest, RegexResult>({
      create: () =>
        new Worker(new URL("./regex.worker.ts", import.meta.url), {
          type: "module",
        }),
      request: next,
      startupMs: 3000,
      executionMs: 500,
      onResult: (result) =>
        setState(
          "error" in result
            ? {
                kind: "error",
                message: result.error,
                invalidPattern: result.invalidPattern,
              }
            : { kind: "done", ...result },
        ),
      onFailure: (failure) => {
        const messages = {
          "startup-timeout":
            "Regex worker did not start within 3 seconds. Try again.",
          "execution-timeout":
            "Regex execution timed out after 500 ms. Try a simpler pattern or shorter text.",
          "worker-error": "Could not run the regex worker. Try again.",
        };
        setState({ kind: "error", message: messages[failure] });
      },
    });
  }

  function edit(next: RegexRequest, nextPreset = "") {
    window.clearTimeout(debounce.current);
    cancel();
    copyAttempt.current += 1;
    setCopied(undefined);
    setRequest(next);
    setPreset(nextPreset);
    setShown(pageSize);
    setState({ kind: next.pattern ? "queued" : "idle" });
    if (next.pattern)
      debounce.current = window.setTimeout(() => run(next), 300);
  }

  async function copyPattern() {
    const attempt = ++copyAttempt.current;
    let success: boolean;
    try {
      await navigator.clipboard.writeText(request.pattern);
      success = true;
    } catch {
      success = false;
    }
    if (copyAttempt.current === attempt)
      setCopied({ pattern: request.pattern, success });
  }

  const activeFlags = regexFlags.filter((flag) => request.flags.includes(flag));
  const invalid = state.kind === "error" && state.invalidPattern;

  return (
    <div className="space-y-4">
      <section
        className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4"
        aria-label="Pattern and flags"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="regex-pattern" className="text-base font-semibold">
            Pattern
          </label>
          <p className="text-foreground-muted">JavaScript RegExp</p>
        </div>
        <div className="flex min-h-11 items-center gap-2 rounded-sm border border-control-border bg-surface-muted px-3 font-mono focus-within:outline-2 focus-within:outline-accent">
          <span aria-hidden="true">/</span>
          <input
            id="regex-pattern"
            className="min-h-11 min-w-0 flex-1 outline-none"
            type="text"
            spellCheck={false}
            autoComplete="off"
            aria-invalid={Boolean(invalid)}
            aria-describedby={invalid ? "regex-error" : undefined}
            value={request.pattern}
            onKeyDown={(event) => {
              if (event.key === "Enter") run(request);
            }}
            onChange={(event) =>
              edit({ ...request, pattern: event.currentTarget.value })
            }
          />
          <span aria-hidden="true">/{request.flags}</span>
        </div>
        <fieldset className="space-y-2">
          <legend className="font-semibold">Flags</legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {regexFlags.map((flag) => (
              <label
                key={flag}
                className="flex min-h-11 items-center gap-2 rounded-sm border border-border p-2"
              >
                <input
                  type="checkbox"
                  aria-label={`${flag} — ${flagHelp[flag][0]}`}
                  className="size-4 shrink-0 accent-accent"
                  checked={request.flags.includes(flag)}
                  onChange={(event) => {
                    const enabled = event.currentTarget.checked;
                    const flags = regexFlags
                      .filter((item) =>
                        item === flag ? enabled : request.flags.includes(item),
                      )
                      .join("");
                    edit({ ...request, flags });
                  }}
                />
                <code>{flag}</code>
                <span className="text-xs text-foreground-muted">
                  {flagHelp[flag][1]}
                </span>
              </label>
            ))}
          </div>
          <p className="text-sm text-foreground-muted">
            {activeFlags.length
              ? `Active flags: ${activeFlags.map((flag) => `${flag} (${flagHelp[flag][0]})`).join(", ")}`
              : "No flags selected"}
          </p>
        </fieldset>
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => run(request)}>Run Regex</Button>
          <label htmlFor="regex-preset">Example</label>
          <select
            id="regex-preset"
            className="min-h-11 rounded-sm border border-control-border bg-surface px-2"
            value={preset}
            onChange={(event) => {
              const selected = presets.find(
                ({ id }) => id === event.currentTarget.value,
              );
              if (selected) {
                const { pattern, text, flags } = selected;
                edit({ pattern, text, flags }, selected.id);
              } else {
                edit(defaultRequest);
              }
            }}
          >
            <option value="">Choose a preset…</option>
            {presets.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <Button
            variant="secondary"
            disabled={!request.pattern}
            onClick={copyPattern}
          >
            Copy Pattern
          </Button>
          <Button variant="ghost" onClick={() => edit(defaultRequest)}>
            Reset
          </Button>
        </div>
        {copied && (
          <p
            role="status"
            className={copied.success ? "text-success" : "text-danger"}
          >
            {copied.success
              ? "Pattern copied."
              : "Could not copy the pattern. Select it and copy it manually."}
          </p>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4">
          <h2 className="text-base font-semibold">Test text</h2>
          <CodeEditor
            label="Test text"
            value={request.text}
            decorations={decorations}
            onChange={(text) => edit({ ...request, text })}
          />
        </section>
        <section
          className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4"
          aria-label="Match results"
        >
          <h2 className="text-base font-semibold">Match results</h2>
          {state.kind === "error" ? (
            <p
              id="regex-error"
              role="alert"
              className="text-danger wrap-anywhere"
            >
              {state.message}
            </p>
          ) : (
            <p
              role="status"
              className={
                state.kind === "done" && state.truncated
                  ? "text-warning"
                  : "text-foreground-muted"
              }
            >
              {state.kind === "idle" &&
                "Enter a pattern to inspect matches and capture groups."}
              {state.kind === "queued" && "Waiting to run…"}
              {state.kind === "running" && "Running regex…"}
              {state.kind === "done" &&
                (state.truncated
                  ? `Partial results. ${matches.length} matches collected before the count or response-size limit.`
                  : matches.length
                    ? `Found ${matches.length} ${matches.length === 1 ? "match" : "matches"}.`
                    : "No matches.")}
            </p>
          )}
          {matches.length > 0 && (
            <MatchResults
              matches={matches}
              shown={shown}
              showMore={() => setShown((count) => count + pageSize)}
            />
          )}
          <p className="text-sm text-foreground-muted">
            Offsets use UTF-16 code units. The end offset is exclusive.
          </p>
        </section>
      </div>

      <details className="space-y-3 rounded-lg border border-border bg-surface p-4">
        <summary className="cursor-pointer font-semibold">
          Regex cheatsheet
        </summary>
        <dl className="grid gap-2 sm:grid-cols-2">
          {cheatsheet.map(([syntax, description]) => (
            <div key={syntax} className="flex flex-wrap gap-x-2">
              <dt>
                <code>{syntax}</code>
              </dt>
              <dd className="text-foreground-muted">{description}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
