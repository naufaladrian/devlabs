"use client";

import { useId, useState } from "react";
import { Button } from "@/shared/components/ui/button";

export function CssOutput({
  title,
  css,
  copyLabel,
  disabled = false,
}: {
  title: string;
  css: string;
  copyLabel: string;
  disabled?: boolean;
}) {
  const id = useId();
  const [feedback, setFeedback] = useState<{ css: string; copied: boolean }>();
  const currentFeedback =
    !disabled && feedback?.css === css ? feedback : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(css);
      setFeedback({ css, copied: true });
    } catch {
      setFeedback({ css, copied: false });
    }
  }

  return (
    <section
      className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4"
      aria-labelledby={id}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <Button onClick={copy} disabled={disabled}>
          {copyLabel}
        </Button>
      </div>
      <pre
        aria-labelledby={id}
        tabIndex={0}
        className="overflow-x-auto rounded-sm bg-surface-muted p-3 text-[0.8125rem]/5"
      >
        <code>{css}</code>
      </pre>
      {currentFeedback && (
        <p
          role="status"
          className={currentFeedback.copied ? "text-success" : "text-danger"}
        >
          {currentFeedback.copied
            ? "CSS copied."
            : "Could not copy CSS. Select the code and copy it manually."}
        </p>
      )}
    </section>
  );
}
