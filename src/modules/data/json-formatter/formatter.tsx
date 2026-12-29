"use client";

import { json } from "@codemirror/lang-json";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";
import { useEffect, useId, useRef, useState } from "react";
import { CodeEditor } from "@/shared/components/editor/code-editor";
import { Button } from "@/shared/components/ui/button";
import {
  maxJsonBytes,
  type Indentation,
  type JsonAction,
  type JsonRequest,
  type JsonResult,
} from "./format-json";

const example = '{ "name": "DevLab", "tools": 3, "active": true }';
const messages: Record<JsonAction, string> = {
  format: "JSON formatted.",
  minify: "JSON minified.",
  validate: "Valid JSON.",
};
const editorExtensions = [
  json(),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: tags.propertyName, color: "var(--accent)" },
      { tag: tags.string, color: "var(--success)" },
      { tag: [tags.number, tags.bool, tags.null], color: "var(--warning)" },
      { tag: tags.invalid, color: "var(--danger)" },
    ]),
  ),
];

type State =
  | { kind: "idle" | "working" }
  | { kind: "error"; message: string }
  | {
      kind: "done";
      output: string;
      action: JsonAction;
      duplicateKeys: boolean;
      copy?: "success" | "error";
    };

function errorMessage(
  source: string,
  result: { error: string; offset?: number },
) {
  if (result.offset === undefined) return result.error;

  const lines = source.slice(0, result.offset).split(/\r\n|[\r\n]/);
  return `${result.error} Line ${lines.length}, column ${lines.at(-1)!.length + 1}.`;
}

export function JsonFormatter() {
  const [source, setSource] = useState("");
  const [indentation, setIndentation] = useState<Indentation>("2");
  const [state, setState] = useState<State>({ kind: "idle" });
  const pending = useRef<{ worker: Worker; timer: number } | null>(null);
  const indentId = useId();

  function cancel() {
    const job = pending.current;
    if (!job) return;

    pending.current = null;
    window.clearTimeout(job.timer);
    job.worker.terminate();
  }

  useEffect(() => cancel, []);

  function updateSource(value: string) {
    cancel();
    setSource(value);
    setState({ kind: "idle" });
  }

  function run(action: JsonAction) {
    cancel();
    if (source.length > maxJsonBytes) {
      setState({
        kind: "error",
        message: "Input exceeds the 1 MiB UTF-8 limit.",
      });
      return;
    }

    setState({ kind: "working" });
    try {
      const worker = new Worker(new URL("./json.worker.ts", import.meta.url), {
        type: "module",
      });
      const timer = window.setTimeout(() => {
        finish({
          kind: "error",
          message: "JSON processing timed out after 3 seconds.",
        });
      }, 3000);
      pending.current = { worker, timer };

      function finish(result: State) {
        if (pending.current?.worker !== worker) return;
        cancel();
        setState(result);
      }

      worker.onmessage = ({ data }: MessageEvent<JsonResult>) => {
        finish(
          "error" in data
            ? { kind: "error", message: errorMessage(source, data) }
            : { kind: "done", action, ...data },
        );
      };
      worker.onerror = (event) => {
        event.preventDefault();
        finish({ kind: "error", message: "Could not run the JSON worker." });
      };
      worker.postMessage({ source, action, indentation } satisfies JsonRequest);
    } catch {
      cancel();
      setState({ kind: "error", message: "Could not run the JSON worker." });
    }
  }

  async function copy() {
    if (state.kind !== "done" || !state.output) return;

    let outcome: "success" | "error";
    try {
      await navigator.clipboard.writeText(state.output);
      outcome = "success";
    } catch {
      outcome = "error";
    }
    setState((current) =>
      current === state ? { ...state, copy: outcome } : current,
    );
  }

  const output = state.kind === "done" ? state.output : "";
  const issue = state.kind === "error" ? state.message : "";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => run("format")}>Format JSON</Button>
        <Button variant="secondary" onClick={() => run("minify")}>
          Minify JSON
        </Button>
        <Button variant="secondary" onClick={() => run("validate")}>
          Validate JSON
        </Button>
        <label htmlFor={indentId} className="pl-1">
          Indent
        </label>
        <select
          id={indentId}
          value={indentation}
          className="min-h-11 rounded-sm border border-control-border bg-surface px-2"
          onChange={(event) => {
            cancel();
            setIndentation(event.currentTarget.value as Indentation);
            setState({ kind: "idle" });
          }}
        >
          <option value="2">2 spaces</option>
          <option value="4">4 spaces</option>
          <option value="tab">Tab</option>
        </select>
        <Button
          variant="ghost"
          onClick={() => {
            updateSource("");
            setIndentation("2");
          }}
        >
          Reset
        </Button>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <section
          aria-label="Input"
          className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Input JSON</h2>
            <Button variant="secondary" onClick={() => updateSource(example)}>
              Load Example
            </Button>
          </div>
          <CodeEditor
            label="Input JSON"
            value={source}
            extensions={editorExtensions}
            onChange={updateSource}
          />
          {issue && (
            <p role="alert" className="text-danger">
              {issue}
            </p>
          )}
        </section>
        <section
          aria-label="Output"
          className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Output</h2>
            <Button variant="secondary" disabled={!output} onClick={copy}>
              Copy Output
            </Button>
          </div>
          <CodeEditor
            label="Output JSON"
            value={output}
            extensions={editorExtensions}
          />
          {!output && (
            <p className="text-foreground-muted">
              Format or minify your JSON to see the output here.
            </p>
          )}
          {state.kind === "done" && state.copy && (
            <p
              role="status"
              className={
                state.copy === "success" ? "text-success" : "text-danger"
              }
            >
              {state.copy === "success"
                ? "Output copied."
                : "Could not copy output. Select the text and copy it manually."}
            </p>
          )}
        </section>
      </div>
      <p className="text-foreground-muted">
        Strict JSON · 1 MiB UTF-8 input limit · Up to 256 nesting levels
      </p>
      <div role="status">
        {state.kind === "working" && "Processing…"}
        {state.kind === "done" && (
          <>
            <p className="text-success">{messages[state.action]}</p>
            {state.duplicateKeys && (
              <p className="text-warning">
                Duplicate property names are preserved here. Other parsers may
                keep only the last value.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
