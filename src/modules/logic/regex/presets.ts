import type { RegexRequest } from "./execute-regex";

export const defaultRequest: RegexRequest = {
  pattern: "",
  text: "",
  flags: "g",
};

export const presets: readonly (RegexRequest & {
  id: string;
  label: string;
})[] = [
  {
    id: "numbers",
    label: "Numbers",
    pattern: String.raw`\b[0-9]+\b`,
    text: "Order 123 and order 456",
    flags: "g",
  },
  {
    id: "email",
    label: "Email addresses",
    pattern: String.raw`[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}`,
    text: "Contact support@example.com or docs@example.org.",
    flags: "gi",
  },
  {
    id: "phone",
    label: "Phone numbers",
    pattern: String.raw`\b\d{3}[- .]\d{3}[- .]\d{4}\b`,
    text: "Call 202-555-0142 or 202 555 0168.",
    flags: "g",
  },
  {
    id: "url",
    label: "Web URLs",
    pattern: String.raw`https?://[^\s<>"\x27]+`,
    text: "Read https://example.org/docs or visit http://example.com",
    flags: "gi",
  },
  {
    id: "date",
    label: "ISO dates",
    pattern: String.raw`\b(?<year>\d{4})-(?<month>\d{2})-(?<day>\d{2})\b`,
    text: "From 2026-03-12 to 2026-04-01",
    flags: "g",
  },
];
