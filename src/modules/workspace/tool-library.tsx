"use client";

import { Search } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import { toolCategories, type ToolMetadata } from "@/shared/types/tool";

export function ToolLibrary({
  tools,
  onNavigate,
}: {
  tools: readonly ToolMetadata[];
  onNavigate?: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const searchId = useId();
  const categoryId = useId();
  const categories = [...new Set(tools.map((tool) => tool.category))];
  const term = query.trim().toLowerCase();
  const results = tools.filter(
    (tool) =>
      (!category || tool.category === category) &&
      [tool.name, tool.description, ...tool.tags].some((field) =>
        field.toLowerCase().includes(term),
      ),
  );

  if (!tools.length) {
    return <p className="text-foreground-muted">No tools are available yet.</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <label
          htmlFor={searchId}
          className="flex min-w-0 flex-1 flex-col gap-1"
        >
          Search tools
          <span className="relative">
            <Search
              aria-hidden="true"
              className="absolute top-3.5 left-3 size-4"
            />
            <input
              id={searchId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.currentTarget.value)}
              className="min-h-11 w-full rounded-sm border border-control-border bg-surface pr-3 pl-9"
            />
          </span>
        </label>
        <label htmlFor={categoryId} className="flex flex-col gap-1">
          Category
          <select
            id={categoryId}
            value={category}
            onChange={(event) => setCategory(event.currentTarget.value)}
            className="min-h-11 rounded-sm border border-control-border bg-surface px-3"
          >
            <option value="">All categories</option>
            {categories.map((key) => (
              <option key={key} value={key}>
                {toolCategories[key]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {results.length ? (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((tool) => (
            <li key={tool.href}>
              <Link
                href={tool.href}
                onNavigate={onNavigate}
                className="block h-full space-y-1 rounded-lg border border-border bg-surface p-4 hover:border-accent"
              >
                <h2 className="text-base font-semibold">{tool.name}</h2>
                <p className="text-foreground-muted">{tool.description}</p>
                <p className="text-xs text-foreground-muted">
                  {toolCategories[tool.category]}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <p role="status">No matching tools.</p>
          <Button
            variant="secondary"
            onClick={() => {
              setQuery("");
              setCategory("");
            }}
          >
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
