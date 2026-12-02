"use client";

import React from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";

export function ProblemSolutionSection() {
  const { language } = useLanguage();
  const copy = landingContent.problemSolution;

  return (
    <section className="border-b border-[var(--border-default)] bg-[var(--bg-surface)] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            {copy.eyebrow[language]}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
            {copy.heading[language]}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
          {copy.pairs.map((pair, idx) => (
            <div
              key={idx}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-main)] p-6 transition-shadow hover:shadow-[var(--shadow-sm)]"
            >
              <div className="flex items-start gap-3">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-warning)]"
                />
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Common Gap
                  </span>
                  <p className="mt-0.5 text-base font-semibold text-[var(--text-primary)] font-hindi-safe">
                    {pair.problem[language]}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-[var(--border-default)] pt-4">
                <CheckCircle2
                  aria-hidden="true"
                  className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-success)]"
                />
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                    With VIDYAAI
                  </span>
                  <p className="mt-0.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
                    {pair.solution[language]}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
