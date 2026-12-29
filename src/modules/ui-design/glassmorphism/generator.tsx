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
    <div className="grid items-start gap-[18px] md:grid-cols-[minmax(240px,300px)_minmax(0,1fr)] md:grid-rows-[auto_1fr]">
      <section
        className="tool-panel md:col-start-2 md:row-start-1"
        aria-labelledby="glass-preview-heading"
      >
        <div className="panel-heading">
          <h2 id="glass-preview-heading" className="font-[650]">
            Live preview
          </h2>
          <div className="flex items-center gap-1 text-xs text-foreground-muted">
            <label htmlFor="glass-background-preset">Background</label>
            <select
              id="glass-background-preset"
              value={settings.background}
              onChange={(event) =>
                update("background", event.currentTarget.value as Background)
              }
            >
              {Object.keys(backgrounds).map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </div>
        </div>
        <div
          className="grid min-h-55 place-items-center overflow-hidden rounded-md m-[18px] mb-3"
          style={{ background }}
        >
          <div
            className="max-w-full px-[38px] py-8 text-center text-[22px]/normal font-semibold text-[#161b38]"
            style={previewStyle}
          >
            <span>Frosted glass</span>
          </div>
        </div>
        <p className="px-[18px] pb-[18px] text-xs text-foreground-muted">
          Blur reveals the colors and shapes behind the surface.
        </p>
        {!backdropSupported && (
          <p className="px-4 pb-4 text-warning" role="status">
            This browser displays the translucent tint without backdrop blur.
          </p>
        )}
      </section>

      <section
        className="tool-panel md:self-stretch md:col-start-1 md:row-span-2 md:row-start-1"
        aria-labelledby="glass-settings-heading"
      >
        <div className="panel-heading">
          <h2 id="glass-settings-heading" className="font-[650]">
            Surface settings
          </h2>
          <Button variant="secondary" onClick={reset}>
            Reset
          </Button>
        </div>
        <div key={resetVersion} className="space-y-3 p-[18px]">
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

      <div className="min-w-0 space-y-4 md:col-start-2 md:row-start-2">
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
          variant="secondary"
          hint="Apply this class to the container behind your glass surface."
        />
      </div>
    </div>
  );
}
