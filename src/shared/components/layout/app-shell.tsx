import { CodeXml } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ToolMetadata } from "@/shared/types/tool";
import { ThemeControl } from "./theme-control";
import { MobileNavigation, WorkspaceNavigation } from "./workspace-navigation";

function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-2 text-lg font-semibold"
    >
      <span className="grid size-8 place-items-center rounded-md bg-accent/10 text-accent">
        <CodeXml aria-hidden="true" className="size-5" />
      </span>
      DevLab
    </Link>
  );
}

export function AppShell({
  children,
  tools,
  search,
}: {
  children: ReactNode;
  tools: readonly ToolMetadata[];
  search: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded-sm focus:bg-surface focus:p-2"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-border bg-surface lg:block">
        <div className="flex min-h-14 items-center border-b border-border px-6">
          <Brand />
        </div>
        <WorkspaceNavigation tools={tools} />
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b border-border bg-surface pr-4 pl-2 md:px-5 lg:justify-end lg:px-6">
          <div className="flex items-center gap-2 lg:hidden">
            <MobileNavigation tools={tools} />
            <Brand />
          </div>
          <div className="flex items-center gap-2">
            {search}
            <ThemeControl />
          </div>
        </header>
        <main id="main-content" tabIndex={-1} className="p-4 md:p-5 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
