"use client";

import React, { useEffect, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import type { GeneratedQuestion } from "@/lib/ai/quiz-generator";
import { evaluateQuizAttempt, type QuizEvaluationSummary } from "@/lib/ai/answer-evaluator";
import { mergeWeaknessRecords } from "@/lib/ai/learning-memory";
import { useAuth } from "@/components/providers/auth-provider";
import {
  recordQuizAttemptAndWeaknesses,
  saveStudentItem,
} from "@/lib/database/student-service";
import type { ClassOption, SubjectId } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface QuizRunnerProps {
  kind: "practice" | "test";
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId?: string;
  chapterTitle: string;
  questions: GeneratedQuestion[];
  sourceLabel: "ai_curriculum" | "verified_curriculum_fallback";
  durationMinutes?: number;
  onReset: () => void;
}

export function QuizRunner({
  kind,
  classLevel,
  subjectId,
  chapterId,
  chapterTitle,
  questions,
  sourceLabel,
  durationMinutes,
  onReset,
}: QuizRunnerProps) {
  const { user, profile, refreshProfile } = useAuth();

  const [activeQuestions, setActiveQuestions] = useState<GeneratedQuestion[]>(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [evaluation, setEvaluation] = useState<QuizEvaluationSummary | null>(null);
  const [bookmarked, setBookmarked] = useState<Record<string, boolean>>({});

  // Optional calm timer for Test mode
  const [secondsLeft, setSecondsLeft] = useState<number>(
    durationMinutes ? durationMinutes * 60 : 0
  );
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!durationMinutes || evaluation || paused || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [durationMinutes, evaluation, paused, secondsLeft]);

  const currentQuestion = activeQuestions[currentIndex];
  if (!currentQuestion) return null;

  const progressPct = Math.round(((currentIndex + 1) / activeQuestions.length) * 100);

  async function handleSubmit() {
    const summary = evaluateQuizAttempt(activeQuestions, answers);
    setEvaluation(summary);

    if (user && profile) {
      const nextWeaknesses = mergeWeaknessRecords(
        profile.weaknesses ?? [],
        summary.results.map((r) => ({
          topic: r.topic,
          subjectId,
          chapterId: chapterId || `${classLevel}-${subjectId}`,
          correct: r.isCorrect,
        }))
      );

      await recordQuizAttemptAndWeaknesses({
        uid: user.uid,
        attempt: {
          id: `attempt-${Date.now()}`,
          kind,
          classLevel,
          subjectId,
          chapterId,
          chapterTitle,
          totalMarks: summary.totalMarks,
          maxMarks: summary.maxMarks,
          correctCount: summary.correctCount,
          totalQuestions: activeQuestions.length,
          accuracyPct: summary.accuracyPct,
          createdAt: new Date().toISOString(),
        },
        weaknesses: nextWeaknesses,
      }).catch(() => {});
      await refreshProfile().catch(() => {});
    }
  }

  function handleRetakeIncorrect() {
    if (!evaluation) return;
    const missedIds = new Set(
      evaluation.results.filter((r) => !r.isCorrect).map((r) => r.questionId)
    );
    const missed = activeQuestions.filter((q) => missedIds.has(q.id));
    if (missed.length === 0) return;
    setActiveQuestions(missed);
    setAnswers({});
    setCurrentIndex(0);
    setEvaluation(null);
  }

  async function handleBookmark(questionId: string, text: string, explanation: string) {
    if (!user) return;
    await saveStudentItem(user.uid, {
      id: `bm-${questionId}`,
      kind: "question",
      subjectId,
      chapterId,
      title: `${chapterTitle} • Question`,
      content: `${text}\n\nExplanation: ${explanation}`,
      createdAt: new Date().toISOString(),
    });
    setBookmarked((prev) => ({ ...prev, [questionId]: true }));
    await refreshProfile();
  }

  if (evaluation) {
    const hasIncorrect = evaluation.incorrectCount > 0;
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Badge variant={evaluation.accuracyPct >= 70 ? "success" : "primary"}>
                  Score: {evaluation.totalMarks} / {evaluation.maxMarks} ({evaluation.accuracyPct}%)
                </Badge>
                <CardTitle className="mt-2 text-2xl">{chapterTitle} — Results</CardTitle>
              </div>
              <div className="flex flex-wrap gap-2">
                {hasIncorrect && (
                  <Button type="button" variant="primary" size="sm" onClick={handleRetakeIncorrect}>
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Retake {evaluation.incorrectCount} Missed</span>
                  </Button>
                )}
                <Button type="button" variant="outline" size="sm" onClick={onReset}>
                  New {kind === "test" ? "Test" : "Quiz"}
                </Button>
              </div>
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              {evaluation.encouragingSummary}
            </p>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {evaluation.topicBreakdown.map((tb) => (
                <div
                  key={tb.topic}
                  className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3.5"
                >
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{tb.topic}</p>
                  <p className="mt-1 text-sm font-bold text-[var(--color-primary)]">
                    {tb.correct} / {tb.total} ({tb.accuracyPct}%)
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Detailed Question Review */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Detailed Explanations</h2>
          {evaluation.results.map((res, idx) => (
            <Card key={res.questionId}>
              <CardContent className="p-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-[var(--text-primary)] font-hindi-safe">
                    Q{idx + 1}. {res.question}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      handleBookmark(res.questionId, res.question, res.explanation)
                    }
                    disabled={bookmarked[res.questionId]}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-[var(--color-primary)] cursor-pointer"
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>{bookmarked[res.questionId] ? "Saved" : "Save"}</span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-3 text-xs">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 font-medium",
                      res.isCorrect ? "text-[var(--color-success)]" : "text-[var(--color-warning)]"
                    )}
                  >
                    {res.isCorrect ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <XCircle className="h-3.5 w-3.5" />
                    )}
                    Your answer: {res.studentAnswer}
                  </span>
                  {!res.isCorrect && (
                    <span className="font-medium text-[var(--color-success)]">
                      Expected: {res.correctAnswer}
                    </span>
                  )}
                </div>

                <p className="rounded-[var(--radius-md)] bg-[var(--bg-main)] p-3 text-xs sm:text-sm text-[var(--text-secondary)] font-hindi-safe">
                  {res.explanation}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;

  return (
    <Card className="shadow-[var(--shadow-sm)]">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant="primary">
              Question {currentIndex + 1} of {activeQuestions.length}
            </Badge>
            <Badge variant="default">
              {sourceLabel === "ai_curriculum" ? "AI Curriculum Quiz" : "Verified Curriculum"}
            </Badge>
          </div>

          {durationMinutes && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold text-[var(--text-secondary)]">
                Time: {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2 py-1 text-xs cursor-pointer"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{paused ? "Resume" : "Pause"}</span>
              </button>
            </div>
          )}
        </div>

        <div
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
        >
          <div
            className="h-full rounded-full bg-[var(--color-primary)] transition-all"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Topic: {currentQuestion.topic} • {currentQuestion.marks} mark
          </p>
          <h2 className="mt-2 text-lg font-semibold text-[var(--text-primary)] font-hindi-safe">
            {currentQuestion.question}
          </h2>
        </div>

        {currentQuestion.options && currentQuestion.options.length > 0 ? (
          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const selected = answers[currentQuestion.id] === opt;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt }))
                  }
                  className={cn(
                    "flex min-h-[46px] w-full items-center rounded-[var(--radius-md)] border px-4 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer font-hindi-safe",
                    selected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--text-primary)]"
                      : "border-[var(--border-default)] bg-[var(--bg-main)] hover:bg-[var(--bg-subtle)]"
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <div>
            <label htmlFor="quiz-text-answer" className="mb-1.5 block text-xs font-medium">
              Your Answer
            </label>
            <textarea
              id="quiz-text-answer"
              rows={3}
              value={answers[currentQuestion.id] ?? ""}
              onChange={(e) =>
                setAnswers((prev) => ({ ...prev, [currentQuestion.id]: e.target.value }))
              }
              placeholder="Write your answer clearly..."
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
            />
          </div>
        )}

        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-default)] pt-4">
          <Button
            type="button"
            variant="outline"
            disabled={currentIndex === 0}
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </Button>

          {currentIndex < activeQuestions.length - 1 ? (
            <Button
              type="button"
              onClick={() =>
                setCurrentIndex((i) => Math.min(activeQuestions.length - 1, i + 1))
              }
            >
              <span>Next Question</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button type="button" onClick={handleSubmit}>
              Submit {kind === "test" ? "Test" : "Quiz"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
