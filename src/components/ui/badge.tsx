import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-all duration-200 ease-out overflow-hidden relative group",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
        destructive:
          "border-transparent bg-error text-error-foreground [a&]:hover:bg-error/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg focus-visible:ring-error/20 dark:focus-visible:ring-error/40",
        success:
          "border-transparent bg-success text-success-foreground [a&]:hover:bg-success/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg focus-visible:ring-success/20 dark:focus-visible:ring-success/40",
        warning:
          "border-transparent bg-warning text-warning-foreground [a&]:hover:bg-warning/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg focus-visible:ring-warning/20 dark:focus-visible:ring-warning/40",
        info:
          "border-transparent bg-info text-info-foreground [a&]:hover:bg-info/90 [a&]:hover:scale-105 [a&]:hover:shadow-lg focus-visible:ring-info/20 dark:focus-visible:ring-info/40",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground [a&]:hover:scale-105 [a&]:hover:shadow-lg [a&]:hover:border-accent-foreground/20",
        "outline-success":
          "border-success text-success [a&]:hover:bg-success-50 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
        "outline-warning":
          "border-warning text-warning [a&]:hover:bg-warning-50 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
        "outline-error":
          "border-error text-error [a&]:hover:bg-error-50 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
        "outline-info":
          "border-info text-info [a&]:hover:bg-info-50 [a&]:hover:scale-105 [a&]:hover:shadow-lg",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span"

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
