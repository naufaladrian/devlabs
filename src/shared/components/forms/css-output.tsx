"use client";

import { useId, useState } from "react";
import { Button } from "@/shared/components/ui/button";

export function CssOutput({
  title,
  css,
  copyLabel,
  disabled = false,
  variant = "primary",
  hint,
}: {
  title: string;
  css: string;
  copyLabel: string;
  disabled?: boolean;
  variant?: "primary" | "secondary";
  hint?: string;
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
    <section className="tool-panel" aria-labelledby={id}>
      <div className="panel-heading">
        <h2 id={id} className="font-[650]">
          {title}
        </h2>
        <Button variant={variant} onClick={copy} disabled={disabled}>
          {copyLabel}
        </Button>
      </div>
      <pre
        aria-labelledby={id}
        tabIndex={0}
        className="overflow-auto whitespace-pre-wrap wrap-anywhere p-4 text-[13px]/[1.65]"
      >
        <code>{css}</code>
      </pre>
      {hint && (
        <p className="px-4 pb-4 text-xs text-foreground-muted">{hint}</p>
      )}
      {currentFeedback && (
        <p
          role="status"
          style={{ padding: "0 16px 16px" }}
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
