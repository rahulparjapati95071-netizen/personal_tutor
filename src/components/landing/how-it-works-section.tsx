"use client";

import React from "react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";

export function HowItWorksSection() {
  const { language } = useLanguage();
  const copy = landingContent.howItWorks;

  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            {copy.eyebrow[language]}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
            {copy.heading[language]}
          </h2>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-4">
          {copy.steps.map((item) => (
            <li
              key={item.step}
              className="relative flex flex-col rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-main)] p-6"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary)] text-xs font-bold tracking-wider text-white">
                {item.step}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)] font-hindi-safe">
                {item.title[language]}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
                {item.description[language]}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
