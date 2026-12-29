import { Decoration, WidgetType } from "@codemirror/view";
import type { RegexMatch } from "./execute-regex";

class ZeroLengthMarker extends WidgetType {
  toDOM(view: { dom: HTMLElement }) {
    const mark = view.dom.ownerDocument.createElement("span");
    mark.className =
      "inline-block h-4 border-l-2 border-warning align-text-bottom";
    mark.setAttribute("role", "img");
    mark.setAttribute("aria-label", "Zero-length match");
    return mark;
  }
}

const marker = Decoration.widget({ widget: new ZeroLengthMarker() });
const highlight = Decoration.mark({
  tagName: "mark",
  class: "bg-warning/20 text-foreground ring-1 ring-warning/40",
});

export function matchHighlights(matches: readonly RegexMatch[]) {
  return Decoration.set(
    matches.map(({ start, end }) =>
      start === end ? marker.range(start) : highlight.range(start, end),
    ),
    true,
  );
}
