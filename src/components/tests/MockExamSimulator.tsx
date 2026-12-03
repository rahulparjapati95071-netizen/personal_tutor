"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookmarkPlus,
  CheckCircle2,
  Clock,
  Flag,
  Loader2,
  Play,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getSubjectsForExamClass } from "@/lib/exam-intelligence/curriculum-2027";
import { saveStudentExamAttempt } from "@/lib/exam-intelligence/exam-storage";
import { queryChapterQuestions } from "@/lib/exam-intelligence/question-store";
import type { ExamClassLevel, ExtractedPYQQuestion } from "@/lib/exam-intelligence/types";
import { saveMistakeEntry } from "@/lib/learning/mistake-book";
import { cn } from "@/lib/utils";

interface MockPaperQuestion {
  id: string;
  section: string;
  questionNumber: string;
  questionText: string;
  marks: number;
  topic: string;
  chapter: string;
  referenceAnswer: string;
  hasOfficialScheme: boolean;
  optionalChoiceGroup?: string;
}

interface MockExamSimulatorProps {
  uid: string;
  defaultClass: ExamClassLevel;
}

export function MockExamSimulator({ uid, defaultClass }: MockExamSimulatorProps) {
  const [classLevel, setClassLevel] = useState<ExamClassLevel>(defaultClass);
  const subjects = useMemo(() => getSubjectsForExamClass(classLevel), [classLevel]);
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id || "c10-science");
  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) || subjects[0],
    [subjects, subjectId]
  );

  const [paperMode, setPaperMode] = useState<"full_mock" | "chapter">("full_mock");
  const [chapterId, setChapterId] = useState<string>("");
  const [questions, setQuestions] = useState<MockPaperQuestion[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedReview, setMarkedReview] = useState<Set<string>>(new Set());
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startedAtMs, setStartedAtMs] = useState<number>(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [savedMistakes, setSavedMistakes] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<{
    earnedMarks: number;
    maxMarks: number;
    accuracyPct: number;
    timeSpentMin: number;
    sectionBreakdown: Array<{ section: string; earned: number; max: number }>;
    weakTopics: Array<{ topic: string; accuracyPct: number }>;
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
  } | null>(null);

  useEffect(() => {
    if (questions.length === 0 || result || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [questions.length, result, secondsLeft]);

  if (!activeSubject) return null;

  function buildPaper() {
    if (!activeSubject) return;
    const pool = queryChapterQuestions({
      classLevel,
      subjectId: activeSubject.id,
      chapterId: paperMode === "chapter" ? chapterId || activeSubject.chapters[0]?.id : undefined,
    });

    const selected: ExtractedPYQQuestion[] = pool.slice(0, paperMode === "full_mock" ? 20 : 8);
    if (selected.length === 0) return;

    const mapped: MockPaperQuestion[] = selected.map((q, idx) => ({
      id: q.id,
      section:
        q.section ||
        (q.marks === 1
          ? "Section A"
          : q.marks === 2
            ? "Section B"
            : q.marks === 3
              ? "Section C"
              : q.marks === 4
                ? "Section D"
                : "Section E"),
      questionNumber: `Q${idx + 1}`,
      questionText: q.questionText,
      marks: q.marks,
      topic: q.topic,
      chapter: q.chapter,
      referenceAnswer: q.officialAnswer?.answerText || `Core NCERT rubric for ${q.topic}`,
      hasOfficialScheme: q.officialAnswer?.sourceType === "official_marking_scheme",
    }));

    setQuestions(mapped);
    setActiveIdx(0);
    setAnswers({});
    setMarkedReview(new Set());
    setResult(null);
    setConfirmSubmit(false);
    setSavedMistakes(new Set());
    setStartedAtMs(Date.now());
    setSecondsLeft(
      paperMode === "full_mock"
        ? Math.min(activeSubject.examPatternSummary.durationMinutes, 180) * 60
        : 30 * 60
    );
  }

  async function submitExam() {
    if (!activeSubject || questions.length === 0) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/exam-intelligence/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          classLevel,
          subjectId: activeSubject.id,
          subjectName: activeSubject.name,
          testMode: paperMode,
          items: questions.map((q) => ({
            questionId: q.id,
            questionText: q.questionText,
            topic: q.topic,
            marks: q.marks,
            studentAnswer: answers[q.id] || "",
            referenceAnswer: q.referenceAnswer,
            hasOfficialMarkingScheme: q.hasOfficialScheme,
          })),
        }),
      });
      if (!res.ok) return;
      const data = await res.json();

      // Compute section-wise breakdown
      const secMap = new Map<string, { earned: number; max: number }>();
      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const it = data.items[i];
        const cur = secMap.get(q.section) || { earned: 0, max: 0 };
        cur.earned += it?.earnedMarks ?? 0;
        cur.max += q.marks;
        secMap.set(q.section, cur);
      }

      const timeSpentMin = Math.max(1, Math.round((Date.now() - startedAtMs) / 60000));
      setResult({
        earnedMarks: data.earnedMarks,
        maxMarks: data.maxMarks,
        accuracyPct: data.accuracyPct,
        timeSpentMin,
        sectionBreakdown: Array.from(secMap.entries()).map(([section, v]) => ({
          section,
          ...v,
        })),
        weakTopics: data.weakTopics || [],
        items: data.items || [],
      });

      await saveStudentExamAttempt(uid, {
        id: data.attemptId,
        classLevel,
        subjectId: activeSubject.id,
        subjectName: activeSubject.name,
        testMode: paperMode,
        totalQuestions: data.totalQuestions,
        correctCount: data.correctCount,
        earnedMarks: data.earnedMarks,
        maxMarks: data.maxMarks,
        accuracyPct: data.accuracyPct,
        weakTopics: data.weakTopics || [],
        completedAt: data.completedAt,
      });
    } finally {
      setSubmitting(false);
    }
  }

  async function saveToMistakeBook(q: MockPaperQuestion, refAns: string) {
    if (!activeSubject) return;
    await saveMistakeEntry(uid, {
      question: q.questionText,
      studentAnswer: answers[q.id] || "(Unattempted)",
      correctAnswer: refAns,
      errorCategory: answers[q.id]?.trim() ? "Incomplete answer" : "Time-management issue",
      subject: activeSubject.name,
      chapter: q.chapter,
      topic: q.topic,
      recommendedCorrection: "Revise this question type in Smart Revision.",
      revisionStatus: "needs_revision",
      source: "mock_test",
    });
    setSavedMistakes((prev) => new Set(prev).add(q.id));
  }

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const activeQ = questions[activeIdx];
  const sections = Array.from(new Set(questions.map((q) => q.section)));

  if (result) {
    return (
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-xl">
              <Trophy className="h-5 w-5 text-[var(--color-primary)]" />
              <span>
                Mock Exam Report: {result.earnedMarks} / {result.maxMarks} ({result.accuracyPct}%)
              </span>
            </CardTitle>
            <Button variant="outline" size="sm" onClick={() => setQuestions([])}>
              New Mock Exam
            </Button>
          </div>
          <CardDescription>
            Time spent: {result.timeSpentMin} min(s) • {activeSubject.name} ({classLevel})
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {result.sectionBreakdown.map((sec) => (
              <div
                key={sec.section}
                className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-xs"
              >
                <p className="font-semibold text-[var(--text-primary)]">{sec.section}</p>
                <p className="mt-1 text-base font-bold text-[var(--color-primary)]">
                  {sec.earned} / {sec.max} Marks
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2.5">
            {result.items.map((it, idx) => {
              const orig = questions[idx];
              if (!orig) return null;
              const isSaved = savedMistakes.has(orig.id);
              return (
                <div
                  key={it.questionId}
                  className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      {orig.questionNumber} ({orig.section}) • {orig.topic}
                    </span>
                    <Badge variant={it.isCorrect ? "success" : "warning"}>
                      {it.earnedMarks} / {it.maxMarks} Marks
                    </Badge>
                  </div>
                  <p className="text-[var(--text-secondary)]">{it.feedback}</p>
                  {!it.isCorrect && (
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isSaved}
                        onClick={() => saveToMistakeBook(orig, it.referenceAnswer)}
                      >
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span>{isSaved ? "Saved to Mistake Book" : "Save to Mistake Book"}</span>
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (questions.length > 0 && activeQ) {
    return (
      <div className="space-y-4">
        {/* Top Exam Timer & Section Bar */}
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                {classLevel} • {activeSubject.name}
              </Badge>
              {sections.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() => {
                    const idx = questions.findIndex((q) => q.section === sec);
                    if (idx >= 0) setActiveIdx(idx);
                  }}
                  className={cn(
                    "rounded-[var(--radius-sm)] px-2.5 py-1 text-xs font-medium cursor-pointer",
                    activeQ.section === sec
                      ? "bg-[var(--color-primary)] text-white"
                      : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                  )}
                >
                  {sec}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-[var(--text-primary)]">
                <Clock className="h-4 w-4 text-[var(--color-primary)]" />
                {String(mins).padStart(2, "0")}:{String(secs).padStart(2, "0")}
              </span>
              {!confirmSubmit ? (
                <Button size="sm" onClick={() => setConfirmSubmit(true)}>
                  Finish &amp; Submit
                </Button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="destructive" onClick={submitExam} disabled={submitting}>
                    {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Confirm Submit"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirmSubmit(false)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Question + Palette Split */}
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_260px]">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge variant="primary">{activeQ.questionNumber}</Badge>
                  <Badge variant="default">{activeQ.section}</Badge>
                  <Badge variant="default">{activeQ.marks} Marks</Badge>
                </div>
                <Button
                  size="sm"
                  variant={markedReview.has(activeQ.id) ? "secondary" : "ghost"}
                  onClick={() =>
                    setMarkedReview((prev) => {
                      const next = new Set(prev);
                      if (next.has(activeQ.id)) next.delete(activeQ.id);
                      else next.add(activeQ.id);
                      return next;
                    })
                  }
                >
                  <Flag className="h-3.5 w-3.5" />
                  <span>{markedReview.has(activeQ.id) ? "Marked" : "Mark for Review"}</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                {activeQ.questionText}
              </p>

              <textarea
                rows={activeQ.marks >= 3 ? 6 : 3}
                value={answers[activeQ.id] || ""}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [activeQ.id]: e.target.value }))
                }
                placeholder="Type your exam response..."
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
              />

              <div className="flex justify-between">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  disabled={activeIdx >= questions.length - 1}
                  onClick={() => setActiveIdx((i) => Math.min(questions.length - 1, i + 1))}
                >
                  Save &amp; Next
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="h-fit">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Question Palette</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-5 gap-1.5">
                {questions.map((q, idx) => {
                  const answered = Boolean(answers[q.id]?.trim());
                  const marked = markedReview.has(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setActiveIdx(idx)}
                      className={cn(
                        "h-9 rounded-[var(--radius-sm)] text-xs font-bold border cursor-pointer",
                        idx === activeIdx && "ring-2 ring-[var(--color-primary)]",
                        marked
                          ? "bg-amber-400/25 border-amber-500 text-amber-800 dark:text-amber-200"
                          : answered
                            ? "bg-[var(--color-success-soft)] border-[var(--color-success)] text-[var(--color-success)]"
                            : "bg-[var(--bg-subtle)] border-[var(--border-default)] text-[var(--text-secondary)]"
                      )}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Answered: {Object.values(answers).filter((v) => v.trim()).length} /{" "}
                {questions.length} • Marked: {markedReview.size}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const availablePyqs = queryChapterQuestions({
    classLevel,
    subjectId: activeSubject.id,
  }).length;

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">CBSE Board-Pattern Mock Exam Simulator</CardTitle>
        <CardDescription>
          Pattern: {activeSubject.examPatternSummary.sectionsSummary} ({availablePyqs} indexed
          official PYQs available for {activeSubject.name})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="ms-class" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Class
            </label>
            <select
              id="ms-class"
              value={classLevel}
              onChange={(e) => {
                const next = e.target.value as ExamClassLevel;
                setClassLevel(next);
                const first = getSubjectsForExamClass(next)[0];
                if (first) setSubjectId(first.id);
              }}
              className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 12">Class 12</option>
            </select>
          </div>
          <div>
            <label htmlFor="ms-subj" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
              Subject (2026–27)
            </label>
            <select
              id="ms-subj"
              value={activeSubject.id}
              onChange={(e) => setSubjectId(e.target.value)}
              className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (Code {s.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <select
            value={paperMode}
            onChange={(e) => setPaperMode(e.target.value as "full_mock" | "chapter")}
            aria-label="Mock paper mode"
            className="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
          >
            <option value="full_mock">Board-Pattern Subject Mock (up to 20 PYQs)</option>
            <option value="chapter">Chapter Mock Paper (up to 8 PYQs)</option>
          </select>

          {paperMode === "chapter" && (
            <select
              value={chapterId || activeSubject.chapters[0]?.id || ""}
              onChange={(e) => setChapterId(e.target.value)}
              aria-label="Mock chapter"
              className="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              {activeSubject.chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.number}: {c.nameEn}
                </option>
              ))}
            </select>
          )}
        </div>

        <Button onClick={buildPaper} disabled={availablePyqs === 0} className="w-full">
          <Play className="h-4 w-4" />
          <span>
            {availablePyqs > 0
              ? "Launch Timed Board Mock Simulator"
              : "No PYQs extracted for this subject yet — switch subject"}
          </span>
        </Button>

        <p className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
          <span>
            Uses official CBSE marking schemes where matched and transparent rubric estimates
            otherwise.
          </span>
        </p>
      </CardContent>
    </Card>
  );
}
