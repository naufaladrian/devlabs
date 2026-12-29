"use client";

import { useId } from "react";

export function ColorField({
  label,
  color,
  draft,
  invalid,
  onChange,
}: {
  label: string;
  color: string;
  draft: string;
  invalid: boolean;
  onChange: (value: string) => void;
}) {
  const id = useId();

  return (
    <div className="space-y-1">
      <label className="font-medium" htmlFor={id}>
        {label}
      </label>
      <div className="flex gap-2">
        <input
          aria-label={`${label} picker`}
          type="color"
          className="size-11 md:size-[38px] shrink-0 cursor-pointer rounded-sm border border-control-border bg-surface p-1"
          value={color.toLowerCase()}
          onChange={(event) =>
            onChange(event.currentTarget.value.toUpperCase())
          }
        />
        <input
          id={id}
          aria-invalid={invalid}
          aria-describedby={invalid ? `${id}-error` : undefined}
          className="min-h-11 md:min-h-[38px] min-w-0 flex-1 rounded-sm border border-control-border bg-surface px-3 font-mono aria-invalid:border-danger"
          value={draft}
          spellCheck={false}
          autoComplete="off"
          onChange={(event) => onChange(event.currentTarget.value)}
        />
      </div>
      {invalid && (
        <p id={`${id}-error`} className="text-sm text-danger">
          Enter a # followed by six hexadecimal digits.
        </p>
      )}
    </div>
  );
}
