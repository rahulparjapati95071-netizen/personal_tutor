"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Lightbulb,
  Loader2,
  MessageSquareText,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getChapterById } from "@/content/curriculum";
import { recordChapterStudy } from "@/lib/database/student-service";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function ChapterWorkspaceContent() {
  const params = useParams<{ subjectId: string; chapterId: string }>();
  const { user, profile, refreshProfile } = useAuth();
  const { language } = useLanguage();

  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [savingProgress, setSavingProgress] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!profile || !user) return null;

  const entry = getChapterById(params.chapterId);

  if (!entry) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <p className="text-sm text-[var(--text-secondary)]">
            This chapter could not be found in the curriculum catalog.
          </p>
          <Link href="/subjects" className={buttonVariants({ variant: "primary", size: "sm" })}>
            Back to Subjects
          </Link>
        </CardContent>
      </Card>
    );
  }

  const { subject, chapter } = entry;
  const currentStatus = profile.chapterProgress?.[chapter.id]?.status ?? "not_started";

  async function handleSaveProgress(status: "in_progress" | "completed", minutesToAdd: number) {
    if (!user) return;
    setSavingProgress(true);
    setStatusMessage(null);
    try {
      await recordChapterStudy({
        uid: user.uid,
        classLevel: subject.classLevel,
        subjectId: subject.id,
        chapterId: chapter.id,
        chapterTitle: chapter.title.en,
        sectionLabel: status === "completed" ? "Completed Chapter" : "Core Lesson & Examples",
        status,
        minutesToAdd,
      });
      await refreshProfile();
      setStatusMessage(
        status === "completed"
          ? "Great job! Chapter marked as completed and saved to your learning history."
          : `Logged ${minutesToAdd} minutes of study toward today's goal!`
      );
    } catch {
      setStatusMessage("Could not save progress right now. Please try again.");
    } finally {
      setSavingProgress(false);
    }
  }

  return (
    <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/subjects/${subject.id}?class=${encodeURIComponent(subject.classLevel)}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--color-primary)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>
              Back to {subject.classLevel} {subject.title[language]}
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {currentStatus === "completed" && (
              <Badge variant="success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed
              </Badge>
            )}
            <Badge variant="default">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {chapter.estimatedMinutes} min lesson
            </Badge>
          </div>
        </div>

        {/* Intro & Objectives */}
        <Card>
          <CardHeader>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
              Chapter {chapter.number} • {subject.classLevel} {subject.title[language]}
            </p>
            <CardTitle className="text-2xl font-hindi-safe">{chapter.title[language]}</CardTitle>
            <p className="mt-2 text-base leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
              {chapter.introduction[language]}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Learning Objectives
              </h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[var(--text-secondary)] font-hindi-safe">
                {chapter.objectives.map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>

            {statusMessage && (
              <div
                role="status"
                className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3.5 text-sm text-[var(--text-primary)]"
              >
                {statusMessage}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                variant="outline"
                disabled={savingProgress}
                onClick={() => handleSaveProgress("in_progress", 15)}
              >
                {savingProgress && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Log 15 mins Study</span>
              </Button>

              <Button
                type="button"
                disabled={savingProgress}
                onClick={() => handleSaveProgress("completed", 15)}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>
                  {currentStatus === "completed" ? "Chapter Completed" : "Mark Chapter Complete"}
                </span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Key Concepts */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Important Concepts</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {chapter.keyConcepts.map((kc, idx) => (
              <Card key={idx}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-hindi-safe">{kc.term}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
                    {kc.summary}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Detailed Lesson */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <BookOpen className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Detailed Lesson</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm sm:text-base leading-relaxed text-[var(--text-primary)] font-hindi-safe">
            {chapter.detailedLesson.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </CardContent>
        </Card>

        {/* Worked Examples */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Worked Examples</h2>
          {chapter.examples.map((ex, idx) => (
            <Card key={idx}>
              <CardHeader>
                <CardTitle className="text-base font-hindi-safe">{ex.title}</CardTitle>
                <p className="text-sm text-[var(--text-secondary)] font-hindi-safe">{ex.problem}</p>
              </CardHeader>
              <CardContent className="space-y-3">
                <ol className="list-decimal space-y-1.5 pl-5 text-sm text-[var(--text-primary)] font-hindi-safe">
                  {ex.steps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ol>
                <p className="rounded-[var(--radius-md)] bg-[var(--color-primary-soft)] px-3.5 py-2 text-sm font-semibold text-[var(--color-primary)] font-hindi-safe">
                  Answer: {ex.answer}
                </p>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Quick Practice Check */}
        <section className="space-y-3">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Chapter Practice Check
          </h2>
          {chapter.practiceQuestions.map((q) => {
            const chosen = selectedAnswers[q.id];
            const answered = chosen !== undefined;
            const correct = chosen === q.correctIndex;

            return (
              <Card key={q.id}>
                <CardHeader>
                  <CardTitle className="text-base font-hindi-safe">{q.question}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {q.options.map((opt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() =>
                          setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))
                        }
                        className={cn(
                          "min-h-[44px] rounded-[var(--radius-md)] border px-4 py-2 text-left text-sm font-medium transition-colors cursor-pointer font-hindi-safe",
                          answered && idx === q.correctIndex
                            ? "border-[var(--color-success)] bg-[var(--color-success-soft)]"
                            : answered && chosen === idx && !correct
                              ? "border-[var(--color-warning)] bg-[var(--color-warning-soft)]"
                              : "border-[var(--border-default)] bg-[var(--bg-main)] hover:bg-[var(--bg-subtle)]"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  {answered && (
                    <div
                      role="status"
                      className={cn(
                        "rounded-[var(--radius-md)] border p-3.5 text-sm font-hindi-safe",
                        correct
                          ? "border-[var(--color-success)]/30 bg-[var(--color-success-soft)]"
                          : "border-[var(--color-warning)]/35 bg-[var(--color-warning-soft)]"
                      )}
                    >
                      <strong>{correct ? "Great job!" : "Let's review:"}</strong> {q.explanation}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </section>

        {/* Revision Notes + Phase 3 AI Teacher note */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="h-4 w-4 text-[var(--color-warning)]" aria-hidden="true" />
                <span>Revision Notes</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-secondary)] font-hindi-safe">
                {chapter.revisionNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageSquareText
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Ask Your AI Personal Teacher</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-[var(--text-secondary)]">
                Ask interactive follow-up questions on <strong>{chapter.title.en}</strong> in
                English, Hindi, or Hinglish—or switch to Step-by-Step or Revision Mode.
              </p>
              <Link
                href={`/teacher?chapter=${encodeURIComponent(chapter.id)}`}
                className={buttonVariants({ variant: "primary", size: "sm" })}
              >
                Open AI Teacher for this Chapter
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
  );
}

export default function ChapterWorkspacePage() {
  return (
    <AppShell title="Chapter Workspace">
      <ChapterWorkspaceContent />
    </AppShell>
  );
}
