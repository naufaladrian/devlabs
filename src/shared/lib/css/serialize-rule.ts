export type CssDeclaration = readonly [property: string, value: string];

export function serializeRule(
  selector: string,
  declarations: readonly CssDeclaration[],
): string {
  const lines = declarations.map(
    ([property, value]) => `  ${property}: ${value};`,
  );
  return `${selector} {\n${lines.join("\n")}\n}`;
}
