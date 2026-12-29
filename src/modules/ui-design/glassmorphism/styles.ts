import type { CssDeclaration } from "@/shared/lib/css/serialize-rule";

export const backgrounds = {
  Aurora:
    "radial-gradient(ellipse at 22% 22%, #a7d9e9, transparent 48%), radial-gradient(ellipse at 72% 77%, #8f65c5, transparent 50%), #7a91c7",
  Ocean:
    "radial-gradient(circle at 30% 25%, #99e8da, transparent 40%), #3883a2",
  Sunset:
    "radial-gradient(circle at 35% 25%, #ffe393, transparent 45%), #d77b83",
} as const;

export type Background = keyof typeof backgrounds;

export const defaultSettings = {
  tint: "#FFFFFF",
  opacity: 20,
  blur: 16,
  radius: 24,
  borderWidth: 1,
  borderColor: "#FFFFFF",
  borderOpacity: 35,
  shadow: true,
  background: "Aurora" as Background,
};

export type GlassSettings = typeof defaultSettings;

export function isHexColor(value: string): boolean {
  return /^#[\da-f]{6}$/i.test(value);
}

function rgba(hex: string, opacity: number): string {
  const channels = [1, 3, 5].map((start) =>
    parseInt(hex.slice(start, start + 2), 16),
  );
  return `rgba(${channels.join(", ")}, ${opacity / 100})`;
}

export function glassDeclarations({
  tint,
  opacity,
  blur,
  radius,
  borderWidth,
  borderColor,
  borderOpacity,
  shadow,
}: GlassSettings): readonly CssDeclaration[] {
  return [
    ["background", rgba(tint, opacity)],
    ["backdrop-filter", `blur(${blur}px)`],
    ["-webkit-backdrop-filter", `blur(${blur}px)`],
    ["border", `${borderWidth}px solid ${rgba(borderColor, borderOpacity)}`],
    ["border-radius", `${radius}px`],
    ["box-shadow", shadow ? "0 8px 32px rgba(0, 0, 0, 0.15)" : "none"],
  ];
}
