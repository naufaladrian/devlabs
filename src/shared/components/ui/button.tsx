import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/shared/lib/utils";

const buttonVariants = cva(
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-[13px] cursor-pointer md:min-h-[42px] whitespace-nowrap disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-150",
  {
    variants: {
      variant: {
        primary: "bg-action text-action-text hover:bg-action/90",
        secondary: "border border-border bg-surface hover:border-accent",
        ghost: "hover:bg-surface-muted",
        danger: "border border-danger text-danger hover:bg-surface-muted",
      },
      size: {
        default: "",
        icon: "size-11 px-0",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild,
  type = "button",
  ...props
}: ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Component = asChild ? Slot : "button";

  return (
    <Component
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      type={asChild ? undefined : type}
      {...props}
    />
  );
}
