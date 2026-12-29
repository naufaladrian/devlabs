"use client";

import { LayoutGrid, Menu, X } from "lucide-react";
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
        "flex min-h-11 items-center gap-2 rounded-sm px-3 font-medium hover:bg-surface-muted",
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
    <nav aria-label="Workspace" className="px-3 py-2">
      <NavigationLink href="/" inDrawer={inDrawer}>
        <LayoutGrid aria-hidden="true" className="size-4" />
        Overview
      </NavigationLink>
      {categories.map((category) => (
        <section key={category} className="mt-3">
          <h2 className="px-3 text-xs font-semibold text-foreground-muted">
            {toolCategories[category]}
          </h2>
          {tools
            .filter((tool) => tool.category === category)
            .map((tool) => (
              <NavigationLink
                key={tool.href}
                href={tool.href}
                inDrawer={inDrawer}
              >
                {tool.name}
              </NavigationLink>
            ))}
        </section>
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
