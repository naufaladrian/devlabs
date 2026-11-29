"use client";

import { SunMoon } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function ThemeControl() {
  const { theme, setTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  return (
    <label className="flex items-center gap-2">
      <SunMoon aria-hidden="true" className="hidden size-4 sm:block" />
      <span className="sr-only">Appearance</span>
      <select
        className="min-h-11 rounded-sm border border-control-border bg-surface px-2"
        value={hydrated ? (theme ?? "system") : "system"}
        onChange={(event) => setTheme(event.currentTarget.value)}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
