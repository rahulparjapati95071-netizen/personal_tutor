"use client";

import React from "react";
import {
  Brain,
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  Languages,
  LineChart,
  ListChecks,
  MessageSquareText,
} from "lucide-react";
import { useLanguage } from "@/components/providers/language-provider";
import { landingContent } from "@/content/landing";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const featureIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  "ai-teacher": MessageSquareText,
  "step-by-step": ListChecks,
  bilingual: Languages,
  practice: FileSpreadsheet,
  tests: ClipboardCheck,
  memory: Brain,
  planner: CalendarClock,
  progress: LineChart,
};

export function FeaturesSection() {
  const { language } = useLanguage();
  const copy = landingContent.features;

  return (
    <section
      id="features"
      className="scroll-mt-20 border-b border-[var(--border-default)] bg-[var(--bg-main)] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            {copy.eyebrow[language]}
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-hindi-safe">
            {copy.heading[language]}
          </h2>
          <p className="mt-3 text-base text-[var(--text-secondary)] font-hindi-safe">
            {copy.subheading[language]}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {copy.items.map((item) => {
            const Icon = featureIconMap[item.id] ?? MessageSquareText;
            return (
              <Card
                key={item.id}
                className="transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-[var(--shadow-sm)]"
              >
                <CardHeader className="pb-3">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <CardTitle className="text-base font-hindi-safe">
                    {item.title[language]}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
                    {item.description[language]}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
