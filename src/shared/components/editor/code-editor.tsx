"use client";

import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import {
  defaultHighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import {
  Annotation,
  EditorState,
  StateEffect,
  StateField,
  type Extension,
} from "@codemirror/state";
import {
  Decoration,
  EditorView,
  keymap,
  type DecorationSet,
} from "@codemirror/view";
import { useLayoutEffect, useRef } from "react";

const externalEdit = Annotation.define<boolean>();
const setDecorations = StateEffect.define<DecorationSet>();
const decorationsField = StateField.define<DecorationSet>({
  create: () => Decoration.none,
  update(decorations, transaction) {
    return (
      transaction.effects.find((effect) => effect.is(setDecorations))?.value ??
      decorations.map(transaction.changes)
    );
  },
  provide: (field) => EditorView.decorations.from(field),
});
const theme = EditorView.theme({
  "&": {
    borderRadius: "0.25rem",
    background: "var(--surface)",
    color: "var(--foreground)",
    height: "var(--editor-height)",
  },
  "&.cm-focused": {
    outline: "2px solid var(--accent)",
    outlineOffset: "-2px",
  },
  ".cm-scroller": { overflow: "auto", padding: "16px" },
  ".cm-content": { fontSize: "0.8125rem", lineHeight: "1.25rem" },
});

export function CodeEditor({
  label,
  hint,
  value,
  extensions,
  decorations,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string;
  extensions?: Extension;
  decorations?: DecorationSet;
  onChange?: (value: string) => void;
}) {
  const element = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const lastValue = useRef("");
  const change = useRef(onChange);
  const readOnly = !onChange;

  useLayoutEffect(() => {
    change.current = onChange;
  }, [onChange]);

  useLayoutEffect(() => {
    if (!element.current) return;

    const editor = new EditorView({
      parent: element.current,
      state: EditorState.create({
        extensions: [
          theme,
          extensions ?? [],
          decorationsField,

          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          EditorState.readOnly.of(readOnly),
          EditorView.editable.of(!readOnly),
          EditorView.contentAttributes.of({
            "aria-label": label,
            "aria-readonly": String(readOnly),
            role: "textbox",
            tabindex: "0",
          }),
          ...(readOnly
            ? []
            : [history(), keymap.of([...defaultKeymap, ...historyKeymap])]),
          EditorView.updateListener.of((update) => {
            if (
              update.docChanged &&
              !update.transactions.some((transaction) =>
                transaction.annotation(externalEdit),
              )
            ) {
              lastValue.current = update.state.doc.toString();
              change.current?.(lastValue.current);
            }
          }),
        ],
      }),
    });
    view.current = editor;
    lastValue.current = "";

    return () => {
      editor.destroy();
      view.current = null;
    };
  }, [extensions, label, readOnly]);

  useLayoutEffect(() => {
    const editor = view.current;
    if (!editor || lastValue.current === value) return;

    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: value },
      annotations: externalEdit.of(true),
    });
    lastValue.current = value;
  }, [extensions, label, readOnly, value]);

  useLayoutEffect(() => {
    view.current?.dispatch({
      effects: setDecorations.of(decorations ?? Decoration.none),
    });
  }, [decorations, extensions, label, readOnly]);

  return (
    <div className="relative [--editor-height:190px] md:[--editor-height:280px]">
      <div ref={element} data-tool-editor />
      {!value && hint && (
        <span className="pointer-events-none absolute inset-x-4 top-4 font-mono text-[13px] text-foreground-muted">
          {hint}
        </span>
      )}
    </div>
  );
}
