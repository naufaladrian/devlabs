"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { ColorField } from "@/shared/components/forms/color-field";
import { CssOutput } from "@/shared/components/forms/css-output";
import { RangeField } from "@/shared/components/forms/range-field";
import { Button } from "@/shared/components/ui/button";
import { serializeRule } from "@/shared/lib/css/serialize-rule";
import {
  backgrounds,
  defaultSettings,
  glassDeclarations,
  isHexColor,
  type Background,
  type GlassSettings,
} from "./styles";

const ranges = [
  { key: "opacity", label: "Opacity", unit: "%", max: 100 },
  { key: "blur", label: "Backdrop blur", unit: "px", max: 40 },
  { key: "radius", label: "Border radius", unit: "px", max: 48 },
  { key: "borderWidth", label: "Border width", unit: "px", max: 4 },
  { key: "borderOpacity", label: "Border opacity", unit: "%", max: 100 },
] as const;

const colors = [
  { key: "tint", label: "Tint color" },
  { key: "borderColor", label: "Border color" },
] as const;

type ColorKey = (typeof colors)[number]["key"];

const defaultColors = {
  tint: defaultSettings.tint,
  borderColor: defaultSettings.borderColor,
};

const subscribe = () => () => {};

function supportsBackdrop() {
  return (
    CSS.supports("backdrop-filter", "blur(1px)") ||
    CSS.supports("-webkit-backdrop-filter", "blur(1px)")
  );
}

export function GlassmorphismGenerator() {
  const [settings, setSettings] = useState(defaultSettings);
  const [drafts, setDrafts] = useState(defaultColors);
  const [resetVersion, setResetVersion] = useState(0);
  const backdropSupported = useSyncExternalStore(
    subscribe,
    supportsBackdrop,
    () => true,
  );
  const declarations = glassDeclarations(settings);
  const css = serializeRule(".glass", declarations);
  const background = backgrounds[settings.background];
  const previewStyle = Object.fromEntries(
    declarations.map(([property, value]) => [
      property.replace(/-([a-z])/g, (_, letter: string) =>
        letter.toUpperCase(),
      ),
      value,
    ]),
  ) as CSSProperties;

  function update<Key extends keyof GlassSettings>(
    key: Key,
    value: GlassSettings[Key],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function changeColor(key: ColorKey, draft: string) {
    setDrafts((current) => ({ ...current, [key]: draft }));
    if (isHexColor(draft)) update(key, draft);
  }

  function reset() {
    setSettings(defaultSettings);
    setDrafts(defaultColors);
    setResetVersion((version) => version + 1);
  }

  return (
    <div className="grid items-start gap-4 lg:grid-cols-[minmax(280px,320px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
      <section
        className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4 lg:col-start-2 lg:row-start-1"
        aria-labelledby="glass-preview-heading"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="glass-preview-heading" className="text-base font-semibold">
            Live preview
          </h2>
          <div className="flex items-center gap-2">
            <label htmlFor="glass-background-preset">Background</label>
            <select
              id="glass-background-preset"
              value={settings.background}
              onChange={(event) =>
                update("background", event.currentTarget.value as Background)
              }
              className="min-h-11 rounded-sm border border-control-border bg-surface px-2"
            >
              {Object.keys(backgrounds).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
        </div>
        <div
          className="relative isolate grid min-h-55 place-items-center overflow-hidden rounded-md p-5"
          style={{ background }}
        >
          <span
            aria-hidden="true"
            className="absolute top-4 left-[15%] size-24 rounded-full bg-white/55"
          />
          <span
            aria-hidden="true"
            className="absolute right-[12%] bottom-5 size-24 rotate-12 rounded-xl bg-indigo-950/30"
          />
          <div
            className="relative max-w-full px-5 py-8 text-center text-xl font-semibold text-slate-950 sm:px-10"
            style={previewStyle}
          >
            <span className="rounded bg-white/80 px-2 py-1">Frosted glass</span>
          </div>
        </div>
        <p className="text-foreground-muted">
          Backdrop blur needs visible content behind the glass.
        </p>
        {!backdropSupported && (
          <p className="text-warning" role="status">
            This browser displays the translucent tint without backdrop blur.
          </p>
        )}
      </section>

      <section
        className="min-w-0 space-y-3 rounded-lg border border-border bg-surface p-4 lg:col-start-1 lg:row-span-2 lg:row-start-1"
        aria-labelledby="glass-settings-heading"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 id="glass-settings-heading" className="text-base font-semibold">
            Surface settings
          </h2>
          <Button variant="secondary" onClick={reset}>
            Reset
          </Button>
        </div>
        <div key={resetVersion} className="space-y-3">
          {colors.map(({ key, label }) => (
            <ColorField
              key={key}
              label={label}
              color={settings[key]}
              draft={drafts[key]}
              invalid={!isHexColor(drafts[key])}
              onChange={(value) => changeColor(key, value)}
            />
          ))}
          {ranges.map(({ key, ...field }) => (
            <RangeField
              key={key}
              {...field}
              value={settings[key]}
              onChange={(value) => update(key, value)}
            />
          ))}
          <label className="flex min-h-11 items-center gap-2">
            <input
              type="checkbox"
              className="size-4 accent-accent"
              checked={settings.shadow}
              onChange={(event) =>
                update("shadow", event.currentTarget.checked)
              }
            />
            Drop shadow
          </label>
        </div>
      </section>

      <div className="min-w-0 space-y-4 lg:col-start-2 lg:row-start-2">
        <CssOutput
          key={resetVersion}
          title="Generated CSS"
          css={css}
          copyLabel="Copy CSS"
          disabled={colors.some(({ key }) => !isHexColor(drafts[key]))}
        />
        <CssOutput
          key={`background-${resetVersion}`}
          title="Background CSS"
          css={serializeRule(".glass-background", [["background", background]])}
          copyLabel="Copy background"
        />
      </div>
    </div>
  );
}
