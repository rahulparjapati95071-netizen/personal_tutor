"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { CURRICULUM_VERSION, getSubjectById } from "@/content/curriculum";
import type { ClassOption, SubjectId } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function SubjectDetailContent() {
  const params = useParams<{ subjectId: string }>();
  const searchParams = useSearchParams();
  const { profile } = useAuth();
  const { language } = useLanguage();

  if (!profile) return null;

  const classParam = searchParams.get("class");
  const classLevel: ClassOption =
    classParam === "Class 9" || classParam === "Class 10"
      ? classParam
      : profile.preferences.classLevel;

  const subject = getSubjectById(classLevel, params.subjectId as SubjectId);

  if (!subject) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            We couldn&apos;t find that subject for {classLevel}.
          </p>
          <Link href="/subjects" className={buttonVariants({ variant: "primary", size: "sm" })}>
            Back to Subjects
          </Link>
        </CardContent>
      </Card>
    );
  }

  const total = subject.chapters.length;
  const completed = subject.chapters.filter(
    (ch) => profile.chapterProgress?.[ch.id]?.status === "completed"
  ).length;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="space-y-6">
        <Link
          href="/subjects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>All Subjects</span>
        </Link>

        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                  {CURRICULUM_VERSION.boardLabel} • {subject.academicYear}
                </p>
                <CardTitle className="mt-1 text-2xl font-hindi-safe">
                  {classLevel} {subject.title[language]}
                </CardTitle>
              </div>
              <Badge variant="primary">
                {completed} / {total} Chapters ({pct}%)
              </Badge>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)] font-hindi-safe">
              {subject.description[language]}
            </p>
          </CardHeader>
          <CardContent>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                style={{ width: `${pct}%` }}
              />
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Chapters</h2>
          {subject.chapters.map((ch) => {
            const status = profile.chapterProgress?.[ch.id]?.status ?? "not_started";
            const isRecommended = ch.id === subject.recommendedChapterId;

            return (
              <div
                key={ch.id}
                className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Chapter {ch.number}
                    </span>
                    {isRecommended && (
                      <Badge variant="primary">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        Recommended
                      </Badge>
                    )}
                    {status === "completed" && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Completed
                      </Badge>
                    )}
                    {status === "in_progress" && (
                      <Badge variant="warning">In Progress</Badge>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] font-hindi-safe">
                    {ch.title[language]}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] font-hindi-safe">
                    {ch.introduction[language]}
                  </p>
                  <p className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Estimated {ch.estimatedMinutes} mins</span>
                  </p>
                </div>

                <Link
                  href={`/subjects/${subject.id}/${ch.id}`}
                  className={buttonVariants({ variant: "primary", size: "md" })}
                >
                  <span>{status === "not_started" ? "Start Lesson" : "Open Lesson"}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
  );
}

export default function SubjectDetailPage() {
  return (
    <AppShell title="Subject Curriculum">
      <Suspense fallback={<div className="min-h-[200px]" />}>
        <SubjectDetailContent />
      </Suspense>
    </AppShell>
  );
}
