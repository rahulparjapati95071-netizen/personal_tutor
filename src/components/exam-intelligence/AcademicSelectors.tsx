"use client";

import React from "react";
import type { ExamClassLevel, ExamSubjectCatalogItem } from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";

interface ClassSelectorProps {
  value: ExamClassLevel;
  onChange: (next: ExamClassLevel) => void;
}

export function ClassSelector({ value, onChange }: ClassSelectorProps) {
  const options: ExamClassLevel[] = ["Class 10", "Class 12"];
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        CBSE Class
      </span>
      <div
        role="group"
        aria-label="Select CBSE Class"
        className="inline-flex w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-1"
      >
        {options.map((cls) => (
          <button
            key={cls}
            type="button"
            onClick={() => onChange(cls)}
            className={cn(
              "flex-1 min-h-[38px] rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors cursor-pointer",
              value === cls
                ? "bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            {cls}
          </button>
        ))}
      </div>
    </div>
  );
}

interface SubjectSelectorProps {
  subjects: ExamSubjectCatalogItem[];
  value: string;
  onChange: (subjectId: string) => void;
}

export function SubjectSelector({ subjects, value, onChange }: SubjectSelectorProps) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor="exam-intel-subject"
        className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]"
      >
        Subject (2026–27 Syllabus)
      </label>
      <select
        id="exam-intel-subject"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-[46px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm font-medium text-[var(--text-primary)]"
      >
        {subjects.map((subj) => (
          <option key={subj.id} value={subj.id}>
            {subj.name} (Code {subj.code})
            {subj.stream && subj.stream !== "Core" ? ` — ${subj.stream}` : ""}
          </option>
        ))}
      </select>
    </div>
  );
}

interface MediumSelectorProps {
  supportedMediums: ("English" | "Hindi")[];
  value: "English" | "Hindi";
  onChange: (next: "English" | "Hindi") => void;
}

export function MediumSelector({ supportedMediums, value, onChange }: MediumSelectorProps) {
  const allMediums: ("English" | "Hindi")[] = ["English", "Hindi"];
  return (
    <div className="space-y-1.5">
      <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
        Medium
      </span>
      <div
        role="group"
        aria-label="Select Medium"
        className="inline-flex w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-1"
      >
        {allMediums.map((med) => {
          const supported = supportedMediums.includes(med);
          const active = value === med;
          return (
            <button
              key={med}
              type="button"
              disabled={!supported}
              onClick={() => supported && onChange(med)}
              title={
                supported
                  ? `Switch to ${med} medium`
                  : `Official CBSE ${med} medium resources are not listed for this subject`
              }
              className={cn(
                "flex-1 min-h-[38px] rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors",
                supported ? "cursor-pointer" : "cursor-not-allowed opacity-45",
                active && supported
                  ? "bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              )}
            >
              {med === "Hindi" ? "हिन्दी (Hindi)" : "English"}
            </button>
          );
        })}
      </div>
    </div>
  );
}
