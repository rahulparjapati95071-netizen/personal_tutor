"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookmarkPlus,
  CheckCircle2,
  FileCheck2,
  Flag,
  Loader2,
  Sparkles,
  Upload,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { BoardExaminerEvaluation } from "@/lib/ai/board-examiner";
import { getSubjectsForExamClass } from "@/lib/exam-intelligence/curriculum-2027";
import { queryChapterQuestions } from "@/lib/exam-intelligence/question-store";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import {
  MISTAKE_ERROR_CATEGORIES,
  saveMistakeEntry,
  type MistakeErrorCategory,
} from "@/lib/learning/mistake-book";

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
]);

function AnswerEvaluatorContent() {
  const { user, profile } = useAuth();

  const [classLevel, setClassLevel] = useState<ExamClassLevel>(
    profile?.preferences.classLevel === "Class 12" ? "Class 12" : "Class 10"
  );
  const subjects = useMemo(() => getSubjectsForExamClass(classLevel), [classLevel]);
  const [subjectId, setSubjectId] = useState<string>("c10-science");
  const activeSubject = useMemo(() => {
    return subjects.find((s) => s.id === subjectId) || subjects[0];
  }, [subjects, subjectId]);

  const [chapterId, setChapterId] = useState<string>("");
  const activeChapter = useMemo(() => {
    if (!activeSubject) return undefined;
    return activeSubject.chapters.find((c) => c.id === chapterId) || activeSubject.chapters[0];
  }, [activeSubject, chapterId]);

  const samplePyqs = useMemo(() => {
    if (!activeSubject || !activeChapter) return [];
    return queryChapterQuestions({
      classLevel,
      subjectId: activeSubject.id,
      chapterId: activeChapter.id,
    }).slice(0, 8);
  }, [classLevel, activeSubject, activeChapter]);

  const [selectedQuestionId, setSelectedQuestionId] = useState<string>("");
  const [questionText, setQuestionText] = useState<string>(
    "Explain the process of photosynthesis in autotrophs and write the balanced chemical equation."
  );
  const [maxMarks, setMaxMarks] = useState<number>(3);
  const [typedAnswer, setTypedAnswer] = useState<string>("");
  const [uploadFile, setUploadFile] = useState<{
    name: string;
    mimeType: "image/png" | "image/jpeg" | "image/webp" | "application/pdf";
    base64: string;
  } | null>(null);

  const [evaluating, setEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [report, setReport] = useState<BoardExaminerEvaluation | null>(null);
  const [mistakeCategory, setMistakeCategory] =
    useState<MistakeErrorCategory>("Missing keywords");
  const [savedToBook, setSavedToBook] = useState(false);
  const [reportedOk, setReportedOk] = useState(false);

  if (!user || !profile || !activeSubject) return null;

  function handleSelectPyq(qid: string) {
    setSelectedQuestionId(qid);
    const found = samplePyqs.find((q) => q.id === qid);
    if (found) {
      setQuestionText(found.questionText);
      setMaxMarks(found.marks);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_MIME.has(file.type)) {
      setErrorMsg("Unsupported file type. Upload PNG, JPG, WEBP, or PDF.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg("File exceeds 5 MB limit. Please compress or crop your answer photo.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      setUploadFile({
        name: file.name,
        mimeType: file.type as "image/png" | "image/jpeg" | "image/webp" | "application/pdf",
        base64,
      });
    };
    reader.readAsDataURL(file);
  }

  async function handleEvaluate(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !activeSubject) return;
    setErrorMsg(null);
    setSavedToBook(false);
    setReportedOk(false);
    setEvaluating(true);

    try {
      const res = await fetch("/api/board-examiner/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid: user.uid,
          classLevel,
          subject: activeSubject.name,
          chapter: activeChapter?.nameEn || activeSubject.name,
          questionId: selectedQuestionId || undefined,
          questionText,
          maxMarks,
          typedAnswer: typedAnswer.trim() || undefined,
          fileBase64: uploadFile?.base64,
          fileMimeType: uploadFile?.mimeType,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Unable to evaluate answer.");
        return;
      }
      const typed = data as BoardExaminerEvaluation;
      setReport(typed);
      setMistakeCategory(typed.suggestedErrorCategory);
      if (typed.extractedAnswer && !typedAnswer.trim()) {
        setTypedAnswer(typed.extractedAnswer);
      }
    } catch {
      setErrorMsg("Network error during answer evaluation.");
    } finally {
      setEvaluating(false);
    }
  }

  async function handleSaveMistake() {
    if (!user || !report) return;
    await saveMistakeEntry(user.uid, {
      question: report.questionText,
      studentAnswer: report.extractedAnswer,
      correctAnswer: report.modelAnswer,
      errorCategory: mistakeCategory,
      subject: report.subject,
      chapter: report.chapter,
      topic: report.chapter,
      recommendedCorrection:
        report.stepByStepCorrections[0] ||
        report.improvementRecommendations[0] ||
        "Revise marking scheme points.",
      revisionStatus: "needs_revision",
      source: "board_examiner",
    });
    setSavedToBook(true);
  }

  async function handleReportIncorrect() {
    if (!user || !report) return;
    const res = await fetch("/api/board-examiner/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: user.uid,
        evaluationId: report.evaluationId,
        rubricVersion: report.rubricVersion,
        questionText: report.questionText,
        reason: "Student flagged AI rubric estimate for human review.",
      }),
    });
    if (res.ok) setReportedOk(true);
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl">AI Board Examiner — Handwritten &amp; Subjective Grader</CardTitle>
              <CardDescription>
                Upload a photo/PDF of your handwritten answer or type your solution for CBSE
                step-marking feedback.
              </CardDescription>
            </div>
            <Badge variant="primary">CBSE Rubric v1</Badge>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleEvaluate} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <div>
                <label htmlFor="be-class" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Class
                </label>
                <select
                  id="be-class"
                  value={classLevel}
                  onChange={(e) => {
                    const next = e.target.value as ExamClassLevel;
                    setClassLevel(next);
                    const first = getSubjectsForExamClass(next)[0];
                    if (first) {
                      setSubjectId(first.id);
                      setChapterId(first.chapters[0]?.id || "");
                    }
                  }}
                  className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="Class 10">Class 10</option>
                  <option value="Class 12">Class 12</option>
                </select>
              </div>

              <div>
                <label htmlFor="be-subj" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Subject
                </label>
                <select
                  id="be-subj"
                  value={activeSubject.id}
                  onChange={(e) => {
                    setSubjectId(e.target.value);
                    const s = subjects.find((x) => x.id === e.target.value);
                    setChapterId(s?.chapters[0]?.id || "");
                  }}
                  className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="be-ch" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Chapter
                </label>
                <select
                  id="be-ch"
                  value={activeChapter?.id || ""}
                  onChange={(e) => setChapterId(e.target.value)}
                  className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  {activeSubject.chapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      Ch {c.number}: {c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="be-marks" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Max Marks
                </label>
                <input
                  id="be-marks"
                  type="number"
                  min={1}
                  max={10}
                  value={maxMarks}
                  onChange={(e) => setMaxMarks(Math.max(1, Math.min(10, Number(e.target.value) || 3)))}
                  className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                />
              </div>
            </div>

            {samplePyqs.length > 0 && (
              <div>
                <label htmlFor="be-pyq" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Optional: Load a real CBSE PYQ from this chapter
                </label>
                <select
                  id="be-pyq"
                  value={selectedQuestionId}
                  onChange={(e) => handleSelectPyq(e.target.value)}
                  className="min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
                >
                  <option value="">-- Enter custom question below --</option>
                  {samplePyqs.map((q) => (
                    <option key={q.id} value={q.id}>
                      [{q.year} {q.examType} • {q.marks}M] {q.questionText.slice(0, 95)}...
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label htmlFor="be-qtext" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                Question Text
              </label>
              <textarea
                id="be-qtext"
                rows={2}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                required
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)] p-4 space-y-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
                  <Upload className="h-4 w-4 text-[var(--color-primary)]" />
                  <span>Upload Handwritten Answer (PNG, JPG, WEBP, or PDF • Max 5MB)</span>
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  onChange={handleFileChange}
                  className="block w-full text-xs text-[var(--text-secondary)] file:mr-3 file:rounded-[var(--radius-sm)] file:border-0 file:bg-[var(--color-primary)] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white cursor-pointer"
                />
                {uploadFile && (
                  <p className="text-xs font-medium text-[var(--color-success)]">
                    Ready: {uploadFile.name} ({uploadFile.mimeType})
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="be-ans" className="mb-1 block text-xs font-semibold text-[var(--text-muted)]">
                  Or Type / Correct Extracted Answer Text
                </label>
                <textarea
                  id="be-ans"
                  rows={4}
                  value={typedAnswer}
                  onChange={(e) => setTypedAnswer(e.target.value)}
                  placeholder="Write your answer or edit OCR-extracted text here..."
                  className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-[var(--radius-md)] bg-[var(--color-error-soft)] p-3 text-xs font-medium text-[var(--color-error)]">
                {errorMsg}
              </p>
            )}

            <div className="flex justify-end">
              <Button type="submit" disabled={evaluating} size="lg">
                {evaluating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Reading &amp; Evaluating Answer...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Evaluate with CBSE Rubric</span>
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {report && (
        <Card className="border-[var(--color-primary)]/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-5 w-5 text-[var(--color-primary)]" />
                <CardTitle className="text-lg">
                  Estimated Score: {report.estimatedMarks} / {report.maxMarks} Marks
                </CardTitle>
              </div>
              <Badge
                variant={
                  report.evaluationSource === "official_marking_scheme" ? "success" : "warning"
                }
              >
                {report.evaluationSource === "official_marking_scheme"
                  ? "Official CBSE Marking Scheme Rubric"
                  : "AI Rubric Estimate"}
              </Badge>
            </div>
            <CardDescription className="text-xs text-[var(--color-warning)]">
              {report.disclaimer} (Rubric: {report.rubricVersion})
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4 text-sm">
            {!report.handwritingReadable && (
              <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-soft)] p-3 text-xs text-[var(--color-warning)]">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  {report.clarityPrompt ||
                    "Handwriting could not be read reliably. Please upload a clearer photo or correct the extracted text and re-evaluate."}
                </span>
              </div>
            )}

            <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Extracted Student Response
              </p>
              <p className="mt-1 whitespace-pre-line font-hindi-safe text-[var(--text-primary)]">
                {report.extractedAnswer}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3 space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success)]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Correct Marking Points</span>
                </p>
                <ul className="list-disc pl-4 text-xs space-y-1">
                  {(report.correctMarkingPoints.length > 0
                    ? report.correctMarkingPoints
                    : ["Partial attempt recorded."]
                  ).map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-soft)] p-3 space-y-1.5">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-warning)]">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Missing Marking Points &amp; Keywords</span>
                </p>
                <ul className="list-disc pl-4 text-xs space-y-1">
                  {[...report.missingMarkingPoints, ...report.missingKeywords].length > 0 ? (
                    [...report.missingMarkingPoints, ...report.missingKeywords].map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))
                  ) : (
                    <li>No major marking gaps detected.</li>
                  )}
                </ul>
              </div>
            </div>

            {(report.conceptualErrors.length > 0 ||
              report.calculationErrors.length > 0 ||
              report.incorrectStatements.length > 0) && (
              <div className="rounded-[var(--radius-md)] border border-[var(--color-error)]/30 bg-[var(--color-error-soft)] p-3 text-xs space-y-1">
                <p className="font-semibold text-[var(--color-error)]">
                  Conceptual / Calculation Corrections
                </p>
                <ul className="list-disc pl-4 space-y-1">
                  {[
                    ...report.conceptualErrors,
                    ...report.calculationErrors,
                    ...report.incorrectStatements,
                  ].map((err, idx) => (
                    <li key={idx}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs space-y-1.5">
              <p className="font-semibold text-[var(--text-primary)]">Model CBSE Answer</p>
              <p className="whitespace-pre-line font-hindi-safe text-[var(--text-secondary)]">
                {report.modelAnswer}
              </p>
            </div>

            {/* Save to Mistake Book & Report */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-default)] pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={mistakeCategory}
                  onChange={(e) => setMistakeCategory(e.target.value as MistakeErrorCategory)}
                  aria-label="Select mistake category"
                  className="h-9 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs"
                >
                  {MISTAKE_ERROR_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <Button size="sm" onClick={handleSaveMistake} disabled={savedToBook}>
                  <BookmarkPlus className="h-4 w-4" />
                  <span>{savedToBook ? "Saved to Mistake Book" : "Save Error to Mistake Book"}</span>
                </Button>
              </div>

              <Button
                size="sm"
                variant="ghost"
                onClick={handleReportIncorrect}
                disabled={reportedOk}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>{reportedOk ? "Feedback Logged" : "Report Incorrect Evaluation"}</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default function AnswerEvaluatorPage() {
  return (
    <AppShell title="AI Board Examiner">
      <AnswerEvaluatorContent />
    </AppShell>
  );
}
