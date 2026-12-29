import { CodeXml } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { ToolMetadata } from "@/shared/types/tool";
import { ThemeControl } from "./theme-control";
import {
  Breadcrumb,
  MobileNavigation,
  WorkspaceNavigation,
} from "./workspace-navigation";

function Brand() {
  return (
    <Link
      href="/"
      className="inline-flex min-h-11 items-center gap-[11px] text-2xl tracking-[-1.3px] font-[750]"
    >
      <span className="grid size-[35px] place-items-center rounded-[9px] bg-action text-action-text">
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
    <div className="min-h-dvh lg:grid lg:grid-cols-[209px_minmax(0,1fr)] min-[68.8125rem]:grid-cols-[232px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-60 focus:rounded-sm focus:bg-surface focus:p-2"
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh overflow-y-auto border-r border-hairline bg-surface lg:flex flex-col">
        <div className="flex min-h-[74px] items-center px-6">
          <Brand />
        </div>
        <WorkspaceNavigation tools={tools} />
        <p className="mt-auto border-t border-hairline px-6 py-5 text-xs text-foreground-muted font-mono flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-success" />
          Local workspace
        </p>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-2 border-b border-hairline bg-surface pr-3 pl-2 md:h-[65px] md:px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-2">
            <MobileNavigation tools={tools} />
            <Breadcrumb tools={tools} />
          </div>
          <div className="flex items-center gap-2">
            {search}
            <ThemeControl />
          </div>
        </header>
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-[1510px] px-4 py-[18px] md:p-6 min-[68.8125rem]:p-8"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
