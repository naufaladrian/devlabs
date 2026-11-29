"use client";

import * as Dialog from "@radix-ui/react-dialog";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

export const Sheet = Dialog.Root;
export const SheetTrigger = Dialog.Trigger;
export const SheetClose = Dialog.Close;
export const SheetTitle = Dialog.Title;

export function SheetContent({
  className,
  ...props
}: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-40 bg-black/45" />
      <Dialog.Content
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-60 max-w-full overflow-y-auto border-r border-border bg-surface shadow-lg motion-safe:animate-[sheet-enter_150ms_ease-out]",
          className,
        )}
        {...props}
      />
    </Dialog.Portal>
  );
}
