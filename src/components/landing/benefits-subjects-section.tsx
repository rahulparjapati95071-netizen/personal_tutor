"use client";

import React from "react";
import { BookMarked, Check, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";
import { Badge } from "@/components/ui/badge";

export function BenefitsSubjectsSection() {
  const { language } = useLanguage();
  const copy = landingContent.benefits;

  return (
    <section
      id="subjects"
      className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-surface)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Benefits */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              {copy.eyebrow[language]}
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
              {copy.heading[language]}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
              {copy.subheading[language]}
            </p>

            <ul className="mt-6 space-y-3.5">
              {copy.points.map((point, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--color-success-soft)] text-[var(--color-success)]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-sm sm:text-base text-[var(--text-primary)] font-hindi-safe">
                    {point[language]}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4 text-xs sm:text-sm text-[var(--text-secondary)]">
              <ShieldCheck
                className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]"
                aria-hidden="true"
              />
              <span className="font-hindi-safe">
                {language === "hi"
                  ? "हम गारंटीड अंकों का झूठा दावा नहीं करते—लक्ष्य है आपकी वास्तविक समझ और नियमित अभ्यास को मजबूत करना।"
                  : language === "hinglish"
                    ? "Hum guaranteed marks ka jhootha wada nahi karte—focus aapki genuine clarity aur consistent practice par hai."
                    : "We never promise guaranteed exam marks. Our focus is building genuine conceptual clarity and steady practice."}
              </span>
            </div>
          </div>

          {/* Right: Subject Matrix */}
          <div className="lg:col-span-6">
            <div className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-main)] p-5 sm:p-6">
              <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-4">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  CBSE Class 9 &amp; 10 Subjects
                </h3>
                <Badge variant="primary">Academic Year 2026-27</Badge>
              </div>

              <div className="mt-4 divide-y divide-[var(--border-default)]">
                {copy.subjects.map((subject, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-4 py-3.5"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--color-primary)]">
                        <BookMarked className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-[var(--text-primary)] font-hindi-safe">
                        {subject.name[language]}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-[var(--text-muted)]">
                      {subject.focus}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
