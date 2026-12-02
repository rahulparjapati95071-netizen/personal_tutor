"use client";

import React, { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItemData {
  id: string;
  question: string;
  answer: string;
}

interface AccordionProps {
  items: AccordionItemData[];
  className?: string;
}

export function Accordion({ items, className }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const baseId = useId();

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {items.map((item) => {
        const isOpen = openId === item.id;
        const buttonId = `${baseId}-btn-${item.id}`;
        const panelId = `${baseId}-panel-${item.id}`;

        return (
          <div
            key={item.id}
            className={cn(
              "rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] transition-colors",
              isOpen
                ? "border-[var(--color-primary)]/40 shadow-[var(--shadow-sm)]"
                : "border-[var(--border-default)]"
            )}
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold text-[var(--text-primary)] cursor-pointer rounded-[var(--radius-lg)] hover:bg-[var(--bg-subtle)]/50 transition-colors"
              >
                <span className="font-hindi-safe">{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform duration-200",
                    isOpen && "rotate-180 text-[var(--color-primary)]"
                  )}
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="px-5 pb-5 pt-0 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] font-hindi-safe"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}
