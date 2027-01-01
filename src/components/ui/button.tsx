import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[background-color,box-shadow,transform,opacity] select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
  {
    variants: {
      variant: {
        primary:
          "bg-ink text-canvas shadow-[0_14px_28px_-12px_rgb(var(--shade)/0.7)] hover:shadow-[0_18px_34px_-10px_rgb(var(--shade)/0.8)]",
        glass: "glass border-line hover:bg-[var(--glass-solid)]",
        ghost: "hover:bg-iris-soft",
        danger: "border border-danger/40 text-danger hover:bg-danger/10",
      },
      size: {
        md: "h-11 rounded-control px-4 text-[0.95rem]",
        lg: "h-14 rounded-[1.15rem] px-7 text-lg",
        icon: "size-11 rounded-control text-lg",
        /** Shares a bar at the bottom of a phone screen with other buttons. */
        bar: "h-11 flex-1 rounded-control px-4 text-[0.95rem] max-[23rem]:gap-1.5 max-[23rem]:px-2 max-[21rem]:[&_svg]:hidden lg:flex-none",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      type={asChild ? undefined : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
