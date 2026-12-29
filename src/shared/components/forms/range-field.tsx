"use client";

import { useId, useState } from "react";

export function RangeField({
  label,
  unit,
  min = 0,
  max,
  value,
  onChange,
}: {
  label: string;
  unit: string;
  min?: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);

  function commit(raw: string, number: number) {
    if (raw !== "" && Number.isFinite(number)) {
      onChange(Math.min(max, Math.max(min, Math.round(number))));
    }
    setDraft(null);
  }

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id}>{label}</label>
        <div className="flex items-center gap-1">
          <input
            aria-label={`${label} in ${unit === "%" ? "percent" : "pixels"}`}
            className="min-h-11 md:min-h-10 w-18 rounded-sm border border-control-border bg-surface px-2 tabular-nums"
            type="number"
            min={min}
            max={max}
            step={1}
            value={draft ?? value}
            onChange={(event) => {
              const {
                value: raw,
                valueAsNumber,
                validity,
              } = event.currentTarget;
              setDraft(raw);
              if (raw !== "" && validity.valid) onChange(valueAsNumber);
            }}
            onBlur={(event) =>
              commit(
                event.currentTarget.value,
                event.currentTarget.valueAsNumber,
              )
            }
            onKeyDown={(event) => {
              if (event.key === "Enter") event.currentTarget.blur();
            }}
          />
          <span
            className="w-5 text-xs text-foreground-muted"
            aria-hidden="true"
          >
            {unit}
          </span>
        </div>
      </div>
      <input
        id={id}
        className="block h-6 w-full cursor-pointer accent-accent"
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(event) => {
          setDraft(null);
          onChange(event.currentTarget.valueAsNumber);
        }}
      />
    </div>
  );
}
