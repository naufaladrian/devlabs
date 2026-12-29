import { globSync } from "node:fs";
import { basename, dirname } from "node:path";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";
import { afterEach, expect, test } from "vitest";
import { toolRegistry } from "@/app/_config/tool-registry";
import { ToolLibrary } from "@/modules/workspace/tool-library";
import { ToolSearch } from "@/modules/workspace/tool-search";
import type { ToolMetadata } from "@/shared/types/tool";

const fixtures = [
  {
    id: "metadata-a",
    href: "/tools/fixture-data",
    name: "Format Sample",
    description: "Format an object",
    category: "data",
    type: "utility",
    tags: ["indenting"],
    icon: "braces",
    status: "stable",
  },
  {
    id: "metadata-b",
    href: "/tools/fixture-ui",
    name: "Style Sample",
    description: "Preview a surface",
    category: "ui-design",
    type: "generator",
    tags: ["color"],
    icon: "palette",
    status: "stable",
  },
] satisfies ToolMetadata[];

afterEach(cleanup);

test("registers each explicit tool page exactly once", () => {
  const pages = globSync("src/app/tools/*/page.tsx");
  const paths = pages.map((page) => basename(dirname(page)));
  expect(paths.every((path) => !path.includes("["))).toBe(true);
  expect(toolRegistry.map((tool) => tool.href).sort()).toEqual(
    paths.map((path) => `/tools/${path}`).sort(),
  );
});

test("filters fixture tools by category and can reset", async () => {
  const user = userEvent.setup();
  render(<ToolLibrary tools={fixtures} />);

  await user.click(screen.getByRole("button", { name: "UI & Design" }));
  expect(screen.getByRole("status").textContent).toBe("1 tool");
  expect(screen.queryByRole("link", { name: /Format Sample/ })).toBeNull();
  await user.click(screen.getByRole("button", { name: "All tools" }));
  expect(screen.getAllByRole("link")).toHaveLength(2);
  expect(
    screen.getByRole("link", { name: /Style Sample/ }).getAttribute("href"),
  ).toBe("/tools/fixture-ui");
});

test("opens workspace search by shortcut, focuses the field, and closes on Escape", async () => {
  const user = userEvent.setup();
  render(
    <>
      <input aria-label="Tool editor" />
      <ToolSearch tools={fixtures} />
    </>,
  );

  await user.click(screen.getByRole("textbox", { name: "Tool editor" }));
  await user.keyboard("{Control>}k{/Control}");
  expect(screen.queryByRole("dialog")).toBeNull();

  const trigger = screen.getByRole("button", { name: "Search tools" });
  trigger.focus();
  await user.keyboard("{Control>}k{/Control}");
  const dialog = screen.getByRole("dialog", { name: "Search tools" });
  expect(document.activeElement).toBe(within(dialog).getByRole("searchbox"));
  await user.type(screen.getByRole("searchbox"), "INDENTING");
  expect(screen.getByRole("link", { name: /Format Sample/ })).toBeTruthy();
  expect(screen.queryByRole("link", { name: /Style Sample/ })).toBeNull();
  await user.type(screen.getByRole("searchbox"), "xyz");
  expect(screen.getByText("No matching tools.")).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Clear search" }));
  expect(screen.getAllByRole("link")).toHaveLength(2);
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(trigger);
});
