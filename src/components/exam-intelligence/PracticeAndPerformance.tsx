"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  LineChart as LineChartIcon,
  Loader2,
  Trash2,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { queryChapterQuestions } from "@/lib/exam-intelligence/question-store";
import type {
  ExamBookmarkRecord,
  ExamClassLevel,
  ExamPracticeAttemptRecord,
  ExamSubjectCatalogItem,
  PredictedPracticeQuestion,
} from "@/lib/exam-intelligence/types";

interface TestQuestionItem {
  questionId: string;
  questionText: string;
  topic: string;
  marks: number;
  referenceAnswer?: string;
  hasOfficialMarkingScheme?: boolean;
  sourceLabel: string;
}

interface EvaluationResult {
  attemptId: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  testMode: "chapter" | "subject" | "full_mock" | "predicted_only";
  totalQuestions: number;
  correctCount: number;
  earnedMarks: number;
  maxMarks: number;
  accuracyPct: number;
  weakTopics: Array<{ topic: string; accuracyPct: number; missedCount: number }>;
  items: Array<{
    questionId: string;
    topic: string;
    maxMarks: number;
    earnedMarks: number;
    isCorrect: boolean;
    referenceAnswer: string;
    feedback: string;
    evaluationLabel: string;
  }>;
  completedAt: string;
}

interface PracticeTestBuilderProps {
  classLevel: ExamClassLevel;
  subject: ExamSubjectCatalogItem;
  selectedChapterId: string;
  predictedQuestions: PredictedPracticeQuestion[];
  uid?: string;
  onAttemptSaved: (attempt: ExamPracticeAttemptRecord) => Promise<void>;
}

export function PracticeTestBuilder({
  classLevel,
  subject,
  selectedChapterId,
  predictedQuestions,
  uid,
  onAttemptSaved,
}: PracticeTestBuilderProps) {
  const [testMode, setTestMode] = useState<
    "chapter" | "subject" | "full_mock" | "predicted_only"
  >("chapter");
  const [questionCount, setQuestionCount] = useState(5);
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [activeItems, setActiveItems] = useState<TestQuestionItem[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  function buildTest() {
    setResult(null);
    setError(null);
    setAnswers({});

    if (testMode === "predicted_only" && predictedQuestions.length > 0) {
      const picked = predictedQuestions.slice(0, questionCount).map((p) => ({
        questionId: p.id,
        questionText: p.questionText,
        topic: p.topic,
        marks: p.suggestedMarks,
        referenceAnswer: p.answer,
        hasOfficialMarkingScheme: false,
        sourceLabel: "AI 2027 Practice Prediction",
      }));
      setActiveItems(picked);
      return;
    }

    const pool = queryChapterQuestions({
      classLevel,
      subjectId: subject.id,
      chapterId: testMode === "chapter" ? selectedChapterId : undefined,
    });

    const targetCount = testMode === "full_mock" ? Math.min(20, Math.max(10, questionCount)) : questionCount;
    const picked = pool.slice(0, targetCount).map((q) => ({
      questionId: q.id,
      questionText: q.questionText,
      topic: q.topic,
      marks: q.marks,
      referenceAnswer: q.officialAnswer?.answerText,
      hasOfficialMarkingScheme:
        q.officialAnswer?.sourceType === "official_marking_scheme",
      sourceLabel: `${q.year} ${q.examType}`,
    }));

    if (picked.length === 0 && predictedQuestions.length > 0) {
      setActiveItems(
        predictedQuestions.slice(0, questionCount).map((p) => ({
          questionId: p.id,
          questionText: p.questionText,
          topic: p.topic,
          marks: p.suggestedMarks,
          referenceAnswer: p.answer,
          hasOfficialMarkingScheme: false,
          sourceLabel: "AI 2027 Practice Prediction",
        }))
      );
      return;
    }

    if (picked.length === 0) {
      setError(
        "No extracted PYQs available for this chapter yet. Generate 2027 predicted questions in the AI Question Predictor tab or switch to Subject Test."
      );
      setActiveItems([]);
      return;
    }

    setActiveItems(picked);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (activeItems.length === 0) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/exam-intelligence/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          classLevel,
          subjectId: subject.id,
          subjectName: subject.name,
          testMode,
          items: activeItems.map((it) => ({
            questionId: it.questionId,
            questionText: it.questionText,
            topic: it.topic,
            marks: it.marks,
            studentAnswer: answers[it.questionId] || "",
            referenceAnswer: it.referenceAnswer,
            hasOfficialMarkingScheme: it.hasOfficialMarkingScheme,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Evaluation failed.");
        return;
      }
      const typed = data as EvaluationResult;
      setResult(typed);

      await onAttemptSaved({
        id: typed.attemptId,
        classLevel: typed.classLevel,
        subjectId: typed.subjectId,
        subjectName: typed.subjectName,
        testMode: typed.testMode,
        totalQuestions: typed.totalQuestions,
        correctCount: typed.correctCount,
        earnedMarks: typed.earnedMarks,
        maxMarks: typed.maxMarks,
        accuracyPct: typed.accuracyPct,
        weakTopics: typed.weakTopics,
        completedAt: typed.completedAt,
      });
    } catch {
      setError("Network error while evaluating test.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">
            CBSE Board Practice Test Builder ({classLevel} — {subject.name})
          </CardTitle>
          <CardDescription>
            Assemble custom tests from verified PYQs, official SQPs, or 2027 predicted questions.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-4">
          <div>
            <label
              htmlFor="pt-mode"
              className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
            >
              Test Mode
            </label>
            <select
              id="pt-mode"
              value={testMode}
              onChange={(e) =>
                setTestMode(
                  e.target.value as "chapter" | "subject" | "full_mock" | "predicted_only"
                )
              }
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="chapter">Chapter Test (PYQs)</option>
              <option value="subject">Subject Mix (PYQs + SQP)</option>
              <option value="full_mock">Extended Mock Test</option>
              <option value="predicted_only">2027 Predicted Set</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="pt-count"
              className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
            >
              Questions
            </label>
            <input
              id="pt-count"
              type="number"
              min={1}
              max={25}
              value={questionCount}
              onChange={(e) =>
                setQuestionCount(Math.max(1, Math.min(25, Number(e.target.value) || 5)))
              }
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="pt-duration"
              className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
            >
              Target Duration (min)
            </label>
            <input
              id="pt-duration"
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Math.max(5, Number(e.target.value) || 20))}
              className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
          </div>

          <div className="flex items-end">
            <Button onClick={buildTest} className="w-full">
              <ClipboardCheck className="h-4 w-4" />
              <span>Create Practice Test</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {error && (
        <p className="rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3 text-xs text-[var(--color-error)]">
          {error}
        </p>
      )}

      {activeItems.length > 0 && !result && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center justify-between rounded-[var(--radius-md)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs text-[var(--text-secondary)]">
            <span>
              <strong>{activeItems.length}</strong> question(s) • Total{" "}
              <strong>{activeItems.reduce((s, q) => s + q.marks, 0)}</strong> marks
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              Target: {durationMinutes} mins
            </span>
          </div>

          {activeItems.map((q, idx) => (
            <Card key={q.questionId}>
              <CardContent className="p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="primary">Q{idx + 1}</Badge>
                    <Badge variant="default">{q.marks} Marks</Badge>
                    <Badge variant="default">{q.topic}</Badge>
                  </div>
                  <span className="text-[11px] text-[var(--text-muted)]">{q.sourceLabel}</span>
                </div>
                <p className="text-sm text-[var(--text-primary)] font-hindi-safe leading-relaxed">
                  {q.questionText}
                </p>
                <textarea
                  rows={q.marks >= 3 ? 4 : 2}
                  value={answers[q.questionId] || ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.questionId]: e.target.value }))
                  }
                  placeholder="Write your board-exam answer here..."
                  aria-label={`Answer for question ${idx + 1}`}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
                />
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-end">
            <Button type="submit" disabled={submitting} size="lg">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Evaluating Answers...</span>
                </>
              ) : (
                <span>Submit & Evaluate Test</span>
              )}
            </Button>
          </div>
        </form>
      )}

      {result && (
        <Card className="border-[var(--color-primary)]/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-[var(--color-primary)]" />
                <CardTitle className="text-lg">
                  Score: {result.earnedMarks} / {result.maxMarks} ({result.accuracyPct}%)
                </CardTitle>
              </div>
              <Badge variant={result.accuracyPct >= 70 ? "success" : "warning"}>
                {result.correctCount} / {result.totalQuestions} questions strong
              </Badge>
            </div>
            <CardDescription>
              Results saved to your personal student progress history.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {result.weakTopics.length > 0 && (
              <div className="rounded-[var(--radius-md)] bg-[var(--color-warning-soft)] p-3 text-xs">
                <p className="font-semibold text-[var(--color-warning)]">
                  Topics needing revision:
                </p>
                <ul className="mt-1 list-disc pl-4 text-[var(--text-primary)]">
                  {result.weakTopics.map((wt) => (
                    <li key={wt.topic}>
                      {wt.topic} ({wt.accuracyPct}% accuracy)
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-3">
              {result.items.map((it, idx) => (
                <div
                  key={it.questionId}
                  className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Q{idx + 1} • {it.topic}
                    </span>
                    <Badge variant={it.isCorrect ? "success" : "warning"}>
                      {it.earnedMarks} / {it.maxMarks} Marks
                    </Badge>
                  </div>
                  <p className="text-[11px] font-medium text-[var(--color-primary)]">
                    {it.evaluationLabel}
                  </p>
                  <p className="text-[var(--text-secondary)]">{it.feedback}</p>
                  <p className="rounded-[var(--radius-sm)] bg-[var(--bg-subtle)] p-2 text-[var(--text-primary)] font-hindi-safe">
                    <strong>Reference Answer:</strong> {it.referenceAnswer}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export function SavedQuestionsList({
  bookmarks,
  onRemove,
  onOpenQuestion,
}: {
  bookmarks: ExamBookmarkRecord[];
  onRemove: (id: string) => void;
  onOpenQuestion: (bookmark: ExamBookmarkRecord) => void;
}) {
  if (bookmarks.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Bookmark className="mx-auto mb-2 h-7 w-7 text-[var(--text-muted)]" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No saved exam questions yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Bookmark questions from the Interactive PDF Reader or Chapter Explorer to revise them
            here.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {bookmarks.map((bm) => (
        <Card key={bm.id}>
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="primary">{bm.classLevel}</Badge>
                <Badge variant="default">{bm.subjectName}</Badge>
                <Badge variant="default">
                  {bm.year} {bm.examType} • {bm.marks}M
                </Badge>
              </div>
              <p className="text-xs font-medium text-[var(--text-muted)]">{bm.chapter}</p>
              <p className="text-sm text-[var(--text-primary)] font-hindi-safe">
                {bm.questionText}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {bm.sourceDocumentId && (
                <Button size="sm" variant="outline" onClick={() => onOpenQuestion(bm)}>
                  Open Paper
                </Button>
              )}
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onRemove(bm.id)}
                aria-label="Remove saved question"
              >
                <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function PerformanceDashboard({
  attempts,
}: {
  attempts: ExamPracticeAttemptRecord[];
}) {
  const summary = useMemo(() => {
    if (attempts.length === 0) {
      return { avgAccuracy: 0, totalQuestions: 0, weakList: [] as string[] };
    }
    const avg = Math.round(
      attempts.reduce((s, a) => s + a.accuracyPct, 0) / attempts.length
    );
    const totalQ = attempts.reduce((s, a) => s + a.totalQuestions, 0);
    const weakSet = new Set<string>();
    for (const a of attempts) {
      for (const wt of a.weakTopics) {
        weakSet.add(wt.topic);
      }
    }
    return { avgAccuracy: avg, totalQuestions: totalQ, weakList: Array.from(weakSet).slice(0, 8) };
  }, [attempts]);

  if (attempts.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <LineChartIcon className="mx-auto mb-2 h-7 w-7 text-[var(--text-muted)]" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No practice tests completed yet
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Complete a practice test in the Practice Tests tab to track accuracy and weak topics.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Tests Completed</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{attempts.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Average Accuracy</p>
            <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">
              {summary.avgAccuracy}%
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Questions Practiced</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {summary.totalQuestions}
            </p>
          </CardContent>
        </Card>
      </div>

      {summary.weakList.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Priority Revision Topics</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {summary.weakList.map((topic) => (
              <Badge key={topic} variant="warning">
                {topic}
              </Badge>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Recent Attempt History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {attempts.map((a) => (
            <div
              key={a.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs"
            >
              <div>
                <p className="font-semibold text-[var(--text-primary)]">
                  {a.classLevel} • {a.subjectName} ({a.testMode.replace(/_/g, " ")})
                </p>
                <p className="text-[var(--text-muted)]">
                  {new Date(a.completedAt).toLocaleString()} • {a.earnedMarks}/{a.maxMarks} marks
                </p>
              </div>
              <Badge variant={a.accuracyPct >= 70 ? "success" : "warning"}>
                <CheckCircle2 className="h-3 w-3" />
                <span>{a.accuracyPct}%</span>
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
