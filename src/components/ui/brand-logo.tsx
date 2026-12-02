import React from "react";
import { brandConfig } from "@/config/brand";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
}

/**
 * Configurable geometric mark + wordmark for the configurable brand identity.
 */
export function BrandLogo({ className, showWordmark = true }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden="true"
        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-[var(--text-inverse)] shadow-[var(--shadow-xs)]"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4 6.5L12 18.5L20 6.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="6.5" r="2.25" fill="currentColor" />
        </svg>
      </span>
      {showWordmark && (
        <span className="flex flex-col leading-none">
          <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
            {brandConfig.name}
          </span>
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            CBSE 9 &amp; 10
          </span>
        </span>
      )}
    </span>
  );
}
