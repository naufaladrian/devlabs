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

function OverviewLink({ inDrawer }: { inDrawer?: boolean }) {
  const active = usePathname() === "/";
  const link = (
    <Link
      href="/"
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex min-h-11 items-center gap-2 rounded-sm px-3 font-medium hover:bg-surface-muted",
        active && "bg-accent/10 text-accent hover:bg-accent/15",
      )}
    >
      <LayoutGrid aria-hidden="true" className="size-4" />
      Overview
    </Link>
  );

  return inDrawer ? <SheetClose asChild>{link}</SheetClose> : link;
}

export function WorkspaceNavigation({ inDrawer }: { inDrawer?: boolean }) {
  return (
    <nav aria-label="Workspace" className="px-3 py-2">
      <OverviewLink inDrawer={inDrawer} />
    </nav>
  );
}

export function MobileNavigation() {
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
        <WorkspaceNavigation inDrawer />
      </SheetContent>
    </Sheet>
  );
}
