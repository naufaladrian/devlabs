"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export function ThemeControl() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const Icon = hydrated && resolvedTheme === "dark" ? Moon : Sun;
  return (
    <label className="relative grid size-11 place-items-center rounded-md hover:bg-surface-muted focus-within:outline-2 focus-within:outline-accent">
      <Icon aria-hidden="true" className="size-[18px]" />
      <span className="sr-only">Appearance</span>
      <select
        className="absolute inset-0 size-full cursor-pointer opacity-0"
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
