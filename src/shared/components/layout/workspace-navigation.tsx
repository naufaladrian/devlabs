"use client";

import {
  LayoutGrid,
  Menu,
  X,
  ChevronRight,
  PanelLeft,
  Regex,
  Braces,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/ui/sheet";
import { cn } from "@/shared/lib/utils";
import { toolCategories, type ToolMetadata } from "@/shared/types/tool";

export function Breadcrumb({ tools }: { tools: readonly ToolMetadata[] }) {
  const path = usePathname();
  const title =
    path === "/" ? "Overview" : tools.find((tool) => tool.href === path)?.name;
  return (
    <div className="flex items-center gap-2.5 min-w-0 text-xs text-foreground-muted">
      <PanelLeft className="size-[18px] hidden md:block" aria-hidden />
      <Link href="/" className={title ? "hidden md:block" : ""}>
        Workspace
      </Link>
      {title && (
        <>
          <ChevronRight aria-hidden className="size-4 hidden md:block" />
          <span className="truncate font-medium text-foreground">{title}</span>
        </>
      )}
    </div>
  );
}
const icons: Record<string, typeof Regex> = {
  braces: Braces,
  layers: Layers,
  regex: Regex,
};
function NavigationLink({
  href,
  inDrawer,
  children,
}: {
  href: string;
  inDrawer?: boolean;
  children: React.ReactNode;
}) {
  const active = usePathname() === href;
  const link = (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-3 rounded-md px-3 font-medium text-[13px] hover:bg-surface-muted",
        active && "bg-accent/10 text-accent hover:bg-accent/15",
      )}
    >
      {children}
    </Link>
  );

  return inDrawer ? <SheetClose asChild>{link}</SheetClose> : link;
}

export function WorkspaceNavigation({
  tools,
  inDrawer,
}: {
  tools: readonly ToolMetadata[];
  inDrawer?: boolean;
}) {
  const categories = [...new Set(tools.map((tool) => tool.category))];

  return (
    <nav aria-label="Workspace" className="px-3.5 py-[18px]">
      <p className="caption mx-2.5 mb-2.5 text-foreground-muted">Workspace</p>
      <NavigationLink href="/" inDrawer={inDrawer}>
        <LayoutGrid aria-hidden="true" className="size-4" />
        Overview
      </NavigationLink>
      {categories.length > 0 && (
        <p className="caption mx-2.5 mt-5 border-t border-hairline pt-5 text-foreground-muted">
          Developer tools
        </p>
      )}
      {categories.map((category) => (
        <details open key={category} className="group mt-1.5 mb-3">
          <summary className="flex items-center justify-between list-none cursor-pointer px-2.5 py-[7px] text-xs font-semibold text-foreground-muted">
            {toolCategories[category]}
            <ChevronRight aria-hidden className="size-3 group-open:rotate-90" />
          </summary>
          {tools
            .filter((tool) => tool.category === category)
            .map((tool) => {
              const Icon = icons[tool.icon] ?? LayoutGrid;
              return (
                <NavigationLink
                  key={tool.href}
                  href={tool.href}
                  inDrawer={inDrawer}
                >
                  <Icon aria-hidden className="size-4 shrink-0" />
                  {tool.name}
                </NavigationLink>
              );
            })}
        </details>
      ))}
    </nav>
  );
}

export function MobileNavigation({
  tools,
}: {
  tools: readonly ToolMetadata[];
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 64rem)");

    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="Open navigation"
        >
          <Menu aria-hidden="true" className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <div className="flex min-h-14 items-center justify-between gap-2 border-b border-border px-3">
          <SheetTitle className="pl-3 text-base font-semibold">
            Navigation
          </SheetTitle>
          <SheetClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close navigation">
              <X aria-hidden="true" className="size-5" />
            </Button>
          </SheetClose>
        </div>
        <WorkspaceNavigation tools={tools} inDrawer />
      </SheetContent>
    </Sheet>
  );
}
