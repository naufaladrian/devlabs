"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/shared/components/ui/button";
import type { ToolMetadata } from "@/shared/types/tool";
import { ToolLibrary } from "./tool-library";

export function ToolSearch({ tools }: { tools: readonly ToolMetadata[] }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function openSearch(event: KeyboardEvent) {
      const target = event.target;
      const editing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.matches("input, textarea, select") ||
          target.closest("[data-tool-editor]"));
      if (
        !editing &&
        !event.defaultPrevented &&
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, []);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Search tools"
          className="md:h-9 md:min-h-9 md:w-[190px] md:justify-start md:border md:border-border md:bg-background md:px-2.5 text-xs text-foreground-muted"
        >
          <Search aria-hidden="true" className="size-4" />
          <span className="hidden md:inline">Search tools...</span>
          <kbd className="ml-auto hidden md:inline rounded border border-hairline bg-surface px-1 text-[10px]">
            ⌘ K
          </kbd>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-12 left-1/2 z-50 max-h-[80dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 space-y-4 overflow-y-auto rounded-xl border border-border bg-surface p-4 shadow-lg"
        >
          <Dialog.Title className="flex min-h-11 items-center pr-12 text-base font-semibold">
            Find a tool
          </Dialog.Title>
          <ToolLibrary tools={tools} onNavigate={() => setOpen(false)} />
          <Dialog.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close search"
              className="absolute top-4 right-4"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
