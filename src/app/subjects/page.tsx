"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { CURRICULUM_VERSION, getSubjectsForClass } from "@/content/curriculum";
import type { ClassOption } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function SubjectsContent() {
  const { profile } = useAuth();
  const { language } = useLanguage();
  const [selectedClass, setSelectedClass] = useState<ClassOption>(
    profile?.preferences.classLevel ?? "Class 10"
  );

  if (!profile) return null;

  const subjects = getSubjectsForClass(selectedClass);

  return (
    <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              {CURRICULUM_VERSION.boardLabel} • {CURRICULUM_VERSION.academicYear}
            </p>
            <h2 className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              Choose a Class &amp; Subject
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Select class"
            className="inline-flex w-fit rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
          >
            {(["Class 9", "Class 10"] as ClassOption[]).map((cls) => (
              <button
                key={cls}
                role="tab"
                type="button"
                aria-selected={selectedClass === cls}
                onClick={() => setSelectedClass(cls)}
                className={cn(
                  "min-h-[40px] rounded-[var(--radius-sm)] px-4 text-sm font-medium transition-colors cursor-pointer",
                  selectedClass === cls
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                {cls}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {subjects.map((subj) => {
            const total = subj.chapters.length;
            const completed = subj.chapters.filter(
              (ch) => profile.chapterProgress?.[ch.id]?.status === "completed"
            ).length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
            const recommended = subj.chapters.find(
              (c) => c.id === subj.recommendedChapterId
            );

            return (
              <Card key={`${subj.classLevel}-${subj.id}`} className="flex flex-col justify-between">
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                        <BookOpen className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <CardTitle className="font-hindi-safe">{subj.title[language]}</CardTitle>
                    </div>
                    <Badge variant={subj.id === "math" || subj.id === "science" ? "primary" : "default"}>
                      {completed}/{total} done ({pct}%)
                    </Badge>
                  </div>
                  <CardDescription className="mt-2 font-hindi-safe">
                    {subj.description[language]}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {recommended && (
                    <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)]">
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Recommended Chapter:
                      </span>{" "}
                      <span className="text-[var(--text-primary)] font-hindi-safe">
                        {recommended.title[language]}
                      </span>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2.5">
                    <Link
                      href={`/subjects/${subj.id}?class=${encodeURIComponent(selectedClass)}`}
                      className={buttonVariants({ variant: "primary", size: "sm" })}
                    >
                      <span>Open Subject</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
  );
}

export default function SubjectsPage() {
  return (
    <AppShell title="Subjects & Classes">
      <SubjectsContent />
    </AppShell>
  );
}
