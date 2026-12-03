"use client";

import React, { useMemo, useState } from "react";
import { GraduationCap, Loader2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getSubjectsForClass } from "@/content/curriculum";
import type { GeneratedQuestion, QuizDifficulty, QuizQuestionType } from "@/lib/ai/quiz-generator";
import { QuizRunner } from "@/components/quiz/quiz-runner";
import { MockExamSimulator } from "@/components/tests/MockExamSimulator";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ClassOption, SubjectId } from "@/types/student";

function TestsContent() {
  const { user, profile } = useAuth();
  const { language } = useLanguage();

  const [modeTab, setModeTab] = useState<"chapter_quiz" | "board_mock">("board_mock");
  const [classLevel, setClassLevel] = useState<ClassOption>(
    profile?.preferences.classLevel === "Class 9" ? "Class 9" : "Class 10"
  );
  const subjects = useMemo(() => getSubjectsForClass(classLevel), [classLevel]);
  const [subjectId, setSubjectId] = useState<SubjectId>(
    profile?.preferences.subjects[0] ?? "science"
  );
  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) ?? subjects[0],
    [subjects, subjectId]
  );
  const [chapterId, setChapterId] = useState<string>(
    activeSubject?.chapters[0]?.id ?? ""
  );
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>("mixed");
  const [questionType, setQuestionType] = useState<QuizQuestionType>("mixed");
  const [durationMinutes, setDurationMinutes] = useState<number>(15);
  const [useTimer, setUseTimer] = useState(true);

  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [testSession, setTestSession] = useState<{
    questions: GeneratedQuestion[];
    source: "ai_curriculum" | "verified_curriculum_fallback";
    chapterTitle: string;
  } | null>(null);

  if (!profile || !user || !activeSubject) return null;

  const activeChapter =
    activeSubject.chapters.find((c) => c.id === chapterId) ?? activeSubject.chapters[0];

  async function handleGenerateTest(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeChapter) return;
    setErrorMsg(null);
    setGenerating(true);

    try {
      const res = await fetch("/api/quizzes/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          classLevel,
          subjectId,
          chapterId: activeChapter.id,
          count,
          difficulty,
          questionType,
          language,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to generate test.");
        return;
      }
      setTestSession({
        questions: data.questions,
        source: data.source,
        chapterTitle: activeChapter.title[language],
      });
    } catch {
      setErrorMsg("Network error while creating test.");
    } finally {
      setGenerating(false);
    }
  }

  if (testSession) {
    return (
      <QuizRunner
        kind="test"
        classLevel={classLevel}
        subjectId={subjectId}
        chapterId={activeChapter?.id}
        chapterTitle={testSession.chapterTitle}
        questions={testSession.questions}
        sourceLabel={testSession.source}
        durationMinutes={useTimer ? durationMinutes : undefined}
        onReset={() => setTestSession(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="mx-auto flex max-w-2xl rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1">
        <button
          type="button"
          onClick={() => setModeTab("board_mock")}
          className={`flex-1 min-h-[40px] rounded-[var(--radius-sm)] text-sm font-medium cursor-pointer ${
            modeTab === "board_mock"
              ? "bg-[var(--color-primary)] text-white"
              : "text-[var(--text-secondary)]"
          }`}
        >
          Board Mock Simulator (Class 10 &amp; 12 PYQs)
        </button>
        <button
          type="button"
          onClick={() => setModeTab("chapter_quiz")}
          className={`flex-1 min-h-[40px] rounded-[var(--radius-sm)] text-sm font-medium cursor-pointer ${
            modeTab === "chapter_quiz"
              ? "bg-[var(--color-primary)] text-white"
              : "text-[var(--text-secondary)]"
          }`}
        >
          Quick Chapter AI Quiz
        </button>
      </div>

      {modeTab === "board_mock" ? (
        <MockExamSimulator
          uid={user.uid}
          defaultClass={profile.preferences.classLevel === "Class 12" ? "Class 12" : "Class 10"}
        />
      ) : (
      <Card className="mx-auto max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <GraduationCap className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>AI Test Center</span>
          </CardTitle>
          <CardDescription>
            Generate a structured chapter test with optional pauseable timing and an instant retake option for missed questions.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerateTest} className="space-y-4">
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
                <label htmlFor="test-class" className="mb-1.5 block text-sm font-medium">
                  Class
                </label>
                <select
                  id="test-class"
                  value={classLevel}
                  onChange={(e) => {
                    const next = e.target.value as ClassOption;
                    setClassLevel(next);
                    const sub = getSubjectsForClass(next)[0];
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
                <label htmlFor="test-subject" className="mb-1.5 block text-sm font-medium">
                  Subject
                </label>
                <select
                  id="test-subject"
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
              <label htmlFor="test-chapter" className="mb-1.5 block text-sm font-medium">
                Chapter
              </label>
              <select
                id="test-chapter"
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

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="test-count" className="mb-1.5 block text-sm font-medium">
                  Questions
                </label>
                <input
                  id="test-count"
                  type="number"
                  min={3}
                  max={25}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="test-diff" className="mb-1.5 block text-sm font-medium">
                  Difficulty
                </label>
                <select
                  id="test-diff"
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
                <label htmlFor="test-type" className="mb-1.5 block text-sm font-medium">
                  Question Type
                </label>
                <select
                  id="test-type"
                  value={questionType}
                  onChange={(e) => setQuestionType(e.target.value as QuizQuestionType)}
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                >
                  <option value="mixed">Mixed</option>
                  <option value="mcq">Multiple Choice</option>
                  <option value="true_false">True / False</option>
                  <option value="short_answer">Short Answer</option>
                  <option value="numerical">Numerical</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5">
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={useTimer}
                  onChange={(e) => setUseTimer(e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-primary)]"
                />
                <span>Include calm timer (pauseable anytime)</span>
              </label>

              {useTimer && (
                <div className="flex items-center gap-2">
                  <label htmlFor="test-mins" className="text-xs text-[var(--text-muted)]">
                    Minutes:
                  </label>
                  <input
                    id="test-mins"
                    type="number"
                    min={5}
                    max={90}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="h-9 w-20 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-sm"
                  />
                </div>
              )}
            </div>

            <Button type="submit" disabled={generating} className="w-full">
              {generating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              <span>Generate &amp; Start Test</span>
            </Button>
          </form>
        </CardContent>
      </Card>
      )}
    </div>
  );
}

export default function TestsPage() {
  return (
    <AppShell title="Test Center">
      <TestsContent />
    </AppShell>
  );
}
