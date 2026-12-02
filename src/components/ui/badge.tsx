import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-[var(--radius-full)] px-3 py-1 text-xs font-medium tracking-tight border",
  {
    variants: {
      variant: {
        default:
          "border-[var(--border-default)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]",
        primary:
          "border-[var(--color-primary)]/20 bg-[var(--color-primary-soft)] text-[var(--color-primary)]",
        success:
          "border-[var(--color-success)]/20 bg-[var(--color-success-soft)] text-[var(--color-success)]",
        warning:
          "border-[var(--color-warning)]/25 bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
        error:
          "border-[var(--color-error)]/20 bg-[var(--color-error-soft)] text-[var(--color-error)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
