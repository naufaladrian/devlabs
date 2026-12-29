"use client";

import { ArrowRight, Braces, Layers, Regex } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  toolCategories,
  type ToolMetadata,
  type ToolCategory,
} from "@/shared/types/tool";
import styles from "./overview.module.css";

const icons = { data: Braces, logic: Regex, "ui-design": Layers };

function ToolArt({ id }: { id: string }) {
  switch (id) {
    case "glassmorphism":
      return (
        <div className={styles.glass}>
          <div className={styles.stack}>
            <span />
            <span />
            <span>&lt;/&gt;</span>
          </div>
        </div>
      );
    case "json-formatter":
      return (
        <div className={styles.json}>
          <pre>{'{\n  "name": "DevLab",\n  "tools": 3\n}'}</pre>
        </div>
      );
    case "regex-playground":
      return (
        <div className={styles.regex}>
          <div>
            <div className={styles.pattern}>{String.raw`/\b\d+\b/g`}</div>
            <div className={styles.sample}>
              Order <mark>123</mark> and <mark>456</mark>
            </div>
          </div>
        </div>
      );
  }
}

export function ToolLibrary({ tools }: { tools: readonly ToolMetadata[] }) {
  const [category, setCategory] = useState<ToolCategory | null>(null);
  const categories = [...new Set(tools.map((tool) => tool.category))];
  const results = tools.filter(
    (tool) => !category || tool.category === category,
  );
  return (
    <section aria-label="Tool library" className="mt-6 md:mt-8 leading-[1.55]">
      <div className="flex items-center gap-3">
        <h2 className="text-[23px] tracking-[-0.8px] font-[650]">
          Tool library
        </h2>
        <span
          role="status"
          className="font-mono text-[11px]/normal border border-hairline rounded-full py-[3px] px-2 bg-surface text-foreground-muted"
        >
          {results.length} {results.length === 1 ? "tool" : "tools"}
        </span>
      </div>
      {!tools.length ? (
        <p>No tools are available yet.</p>
      ) : (
        <>
          <div
            role="group"
            aria-label="Tool categories"
            className={styles.tabs}
          >
            {[null, ...categories].map((key) => (
              <button
                key={key ?? "all"}
                type="button"
                aria-pressed={category === key}
                onClick={() => setCategory(key)}
              >
                {key ? toolCategories[key] : "All tools"}
              </button>
            ))}
          </div>
          <div className={styles.cards}>
            {results.map((tool) => {
              const Icon = icons[tool.category];
              return (
                <Link href={tool.href} key={tool.href} className={styles.card}>
                  <div aria-hidden className={styles.visual}>
                    <ToolArt id={tool.id} />
                  </div>
                  <div className={styles.body}>
                    <span className="inline-flex gap-1.5 items-center font-mono text-[11px]/normal text-foreground-muted mb-2.5">
                      <Icon aria-hidden size={14} strokeWidth={1.6} />
                      {toolCategories[tool.category]}
                    </span>
                    <h3 className="text-[18px]/[1.35] font-bold tracking-[-0.6px]">
                      {tool.name}
                    </h3>
                    <p className="mt-2 text-sm md:text-[13px] leading-[1.6] text-foreground-muted">
                      {tool.description}
                    </p>
                  </div>
                  <div className="flex justify-between border-t border-hairline py-3 px-[18px] text-accent text-[12px] font-[650]">
                    Open tool{" "}
                    <ArrowRight aria-hidden size={18} strokeWidth={1.6} />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
