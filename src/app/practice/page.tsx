"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, Sparkles } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getChapterById, getSubjectsForClass } from "@/content/curriculum";
import type { GeneratedQuestion, QuizDifficulty, QuizQuestionType } from "@/lib/ai/quiz-generator";
import { QuizRunner } from "@/components/quiz/quiz-runner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClassOption, SubjectId } from "@/types/student";

function PracticeContent() {
  const searchParams = useSearchParams();
  const { user, profile } = useAuth();
  const { language } = useLanguage();

  const chapterParam = searchParams.get("chapter");
  const matched = chapterParam ? getChapterById(chapterParam) : null;

  const [classLevel, setClassLevel] = useState<ClassOption>(
    matched?.subject.classLevel ?? profile?.preferences.classLevel ?? "Class 10"
  );
  const subjects = useMemo(() => getSubjectsForClass(classLevel), [classLevel]);
  const [subjectId, setSubjectId] = useState<SubjectId>(
    matched?.subject.id ?? profile?.preferences.subjects[0] ?? "math"
  );
  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) ?? subjects[0],
    [subjects, subjectId]
  );
  const [chapterId, setChapterId] = useState<string>(
    matched?.chapter.id ?? activeSubject?.chapters[0]?.id ?? ""
  );

  const [count, setCount] = useState<number>(5);
  const [customCount, setCustomCount] = useState<string>("5");
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("mixed");
  const [questionType, setQuestionType] = useState<QuizQuestionType>("mcq");

  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [quizSession, setQuizSession] = useState<{
    questions: GeneratedQuestion[];
    source: "ai_curriculum" | "verified_curriculum_fallback";
    chapterTitle: string;
  } | null>(null);

  if (!profile || !user || !activeSubject) return null;

  const activeChapter =
    activeSubject.chapters.find((c) => c.id === chapterId) ?? activeSubject.chapters[0];

  async function handleStartQuiz(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeChapter) return;
    setErrorMsg(null);
    setGenerating(true);

    const finalCount = Math.max(1, Math.min(30, Number(customCount) || count));

    try {
      const res = await fetch("/api/quizzes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          classLevel,
          subjectId,
          chapterId: activeChapter.id,
          count: finalCount,
          difficulty,
          questionType,
          language,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Could not generate quiz.");
        return;
      }

      setQuizSession({
        questions: data.questions,
        source: data.source,
        chapterTitle: activeChapter.title[language],
      });
    } catch {
      setErrorMsg("Network error while preparing practice questions.");
    } finally {
      setGenerating(false);
    }
  }

  if (quizSession) {
    return (
      <QuizRunner
        kind="practice"
        classLevel={classLevel}
        subjectId={subjectId}
        chapterId={activeChapter?.id}
        chapterTitle={quizSession.chapterTitle}
        questions={quizSession.questions}
        sourceLabel={quizSession.source}
        onReset={() => setQuizSession(null)}
      />
    );
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Sparkles className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
          <span>Practice Questions &amp; AI Quiz Generator</span>
        </CardTitle>
        <CardDescription>
          Choose a chapter, question count, difficulty, and format—answers are shown with explanations only after you submit.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleStartQuiz} className="space-y-4">
          {errorMsg && (
            <div
              role="alert"
              className="rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3 text-sm"
            >
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-class" className="mb-1.5 block text-sm font-medium">
                Class
              </label>
              <select
                id="p-class"
                value={classLevel}
                onChange={(e) => {
                  const next = e.target.value as ClassOption;
                  setClassLevel(next);
                  const nextSubs = getSubjectsForClass(next);
                  const sub = nextSubs[0];
                  if (sub) {
                    setSubjectId(sub.id);
                    setChapterId(sub.chapters[0]?.id ?? "");
                  }
                }}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                <option value="Class 9">Class 9</option>
                <option value="Class 10">Class 10</option>
              </select>
            </div>

            <div>
              <label htmlFor="p-subject" className="mb-1.5 block text-sm font-medium">
                Subject
              </label>
              <select
                id="p-subject"
                value={subjectId}
                onChange={(e) => {
                  const nextId = e.target.value as SubjectId;
                  setSubjectId(nextId);
                  const sub = subjects.find((s) => s.id === nextId);
                  if (sub?.chapters[0]) setChapterId(sub.chapters[0].id);
                }}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title[language]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="p-chapter" className="mb-1.5 block text-sm font-medium">
              Chapter
            </label>
            <select
              id="p-chapter"
              value={activeChapter?.id ?? ""}
              onChange={(e) => setChapterId(e.target.value)}
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            >
              {activeSubject.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  Ch {ch.number}: {ch.title[language]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <p className="mb-1.5 text-sm font-medium">Number of Questions</p>
            <div className="flex flex-wrap items-center gap-2">
              {[5, 10, 20].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setCount(preset);
                    setCustomCount(String(preset));
                  }}
                  className={`min-h-[40px] rounded-[var(--radius-md)] border px-4 text-sm font-medium cursor-pointer ${
                    Number(customCount) === preset
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                      : "border-[var(--border-default)] bg-[var(--bg-main)]"
                  }`}
                >
                  {preset} Questions
                </button>
              ))}
              <input
                type="number"
                min={1}
                max={30}
                value={customCount}
                onChange={(e) => setCustomCount(e.target.value)}
                aria-label="Custom number of questions"
                className="min-h-[40px] w-24 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="p-diff" className="mb-1.5 block text-sm font-medium">
                Difficulty
              </label>
              <select
                id="p-diff"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuizDifficulty)}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>

            <div>
              <label htmlFor="p-type" className="mb-1.5 block text-sm font-medium">
                Question Type
              </label>
              <select
                id="p-type"
                value={questionType}
                onChange={(e) => setQuestionType(e.target.value as QuizQuestionType)}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              >
                <option value="mcq">Multiple Choice</option>
                <option value="true_false">True / False</option>
                <option value="fill_blank">Fill in the Blanks</option>
                <option value="short_answer">Short Answer</option>
                <option value="numerical">Numerical</option>
                <option value="mixed">Mixed</option>
              </select>
            </div>
          </div>

          <Button type="submit" disabled={generating} className="w-full">
            {generating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            <span>Start Practice Quiz</span>
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export default function PracticePage() {
  return (
    <AppShell title="Practice Engine">
      <Suspense fallback={<div className="min-h-[200px]" />}>
        <PracticeContent />
      </Suspense>
    </AppShell>
  );
}
