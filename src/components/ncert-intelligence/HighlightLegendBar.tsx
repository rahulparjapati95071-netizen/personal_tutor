"use client";

import React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HighlightCategory, HighlightColorGroup } from "@/services/exam-intelligence/types";

export const HIGHLIGHT_CATEGORY_META: Record<
  HighlightCategory,
  { label: string; colorGroup: HighlightColorGroup; shortDesc: string }
> = {
  frequently_asked: {
    label: "Frequently Asked",
    colorGroup: "amber",
    shortDesc: "Repeated across multiple CBSE board years",
  },
  historical_pyq: {
    label: "PYQ Linked",
    colorGroup: "amber",
    shortDesc: "Directly tested in verified past papers",
  },
  important_definition: {
    label: "Definitions & Theorems",
    colorGroup: "emerald",
    shortDesc: "Core NCERT definitions and board theorems",
  },
  important_formula: {
    label: "Formulas",
    colorGroup: "emerald",
    shortDesc: "Marking-scheme formulas and identities",
  },
  scientific_reaction: {
    label: "Reactions",
    colorGroup: "emerald",
    shortDesc: "Key balanced chemical equations",
  },
  important_diagram: {
    label: "Diagrams",
    colorGroup: "emerald",
    shortDesc: "Frequently labelled NCERT figures",
  },
  important_date_event: {
    label: "Dates & Events",
    colorGroup: "sky",
    shortDesc: "Key historical timelines and acts",
  },
  syllabus_critical: {
    label: "Syllabus Critical",
    colorGroup: "sky",
    shortDesc: "Indexed core 2026–27 concept",
  },
  competency_based: {
    label: "Competency / Case",
    colorGroup: "violet",
    shortDesc: "AI-recommended competency focus",
  },
  numerical_concept: {
    label: "Numericals",
    colorGroup: "violet",
    shortDesc: "High-yield calculation patterns",
  },
};

export const COLOR_GROUP_BADGE_CLASSES: Record<HighlightColorGroup, string> = {
  amber:
    "border-amber-400/70 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-700/60",
  indigo:
    "border-indigo-500 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-200 dark:border-indigo-600",
  emerald:
    "border-emerald-400/70 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 dark:border-emerald-700/60",
  sky: "border-sky-400/70 bg-sky-50 text-sky-900 dark:bg-sky-950/40 dark:text-sky-200 dark:border-sky-700/60",
  violet:
    "border-violet-400/70 bg-violet-50 text-violet-900 dark:bg-violet-950/40 dark:text-violet-200 dark:border-violet-700/60",
};

export const PARAGRAPH_HIGHLIGHT_CLASSES: Record<HighlightColorGroup, string> = {
  amber:
    "border-l-4 border-l-amber-500 bg-amber-50/65 hover:bg-amber-100/70 dark:bg-amber-950/20 dark:hover:bg-amber-950/35",
  indigo:
    "border-l-4 border-l-indigo-600 bg-indigo-50/80 hover:bg-indigo-100/80 dark:bg-indigo-950/35 dark:hover:bg-indigo-950/50",
  emerald:
    "border-l-4 border-l-emerald-500 bg-emerald-50/60 hover:bg-emerald-100/70 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/35",
  sky: "border-l-4 border-l-sky-500 bg-sky-50/60 hover:bg-sky-100/70 dark:bg-sky-950/20 dark:hover:bg-sky-950/35",
  violet:
    "border-l-4 border-l-violet-500 bg-violet-50/60 hover:bg-violet-100/70 dark:bg-violet-950/20 dark:hover:bg-violet-950/35",
};

interface HighlightLegendBarProps {
  showHighlights: boolean;
  onToggleShowHighlights: () => void;
  enabledCategories: Set<HighlightCategory>;
  onToggleCategory: (cat: HighlightCategory) => void;
  presentCategories: HighlightCategory[];
}

export function HighlightLegendBar({
  showHighlights,
  onToggleShowHighlights,
  enabledCategories,
  onToggleCategory,
  presentCategories,
}: HighlightLegendBarProps) {
  const categoriesToShow =
    presentCategories.length > 0
      ? presentCategories
      : (["frequently_asked", "important_definition", "important_formula", "competency_based", "syllabus_critical"] as HighlightCategory[]);

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)]/70 px-3 py-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Highlight Legend:</span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Repeated PYQ
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-indigo-600" /> Selected
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Formula / Marking
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-sky-500" /> Indexed
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-full bg-violet-500" /> AI Practice Focus
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleShowHighlights}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
        >
          {showHighlights ? (
            <>
              <Eye className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <span>Highlights On</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span>Highlights Off</span>
            </>
          )}
        </button>
      </div>

      {showHighlights && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {categoriesToShow.map((cat) => {
            const meta = HIGHLIGHT_CATEGORY_META[cat];
            const active = enabledCategories.has(cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onToggleCategory(cat)}
                title={meta.shortDesc}
                className={cn(
                  "cursor-pointer rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-all",
                  active
                    ? COLOR_GROUP_BADGE_CLASSES[meta.colorGroup]
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-muted)] opacity-65 hover:opacity-100"
                )}
              >
                {meta.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
