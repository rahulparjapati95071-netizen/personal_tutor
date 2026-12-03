"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { findRelatedQuestions } from "@/lib/exam-intelligence/question-store";
import type { ExtractedPYQQuestion, OfficialAnswerRecord } from "@/lib/exam-intelligence/types";
import { ResourceSourceBadge } from "./ResourceSourceBadge";

export function OfficialAnswerCard({ answer }: { answer: OfficialAnswerRecord }) {
  return (
    <Card className="border-[var(--color-success)]/35 bg-[var(--color-success-soft)]">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-success)]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Official CBSE Marking Scheme</span>
          </div>
          <Badge variant="success">Verified Key</Badge>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2 text-sm text-[var(--text-primary)] font-hindi-safe">
        <p className="whitespace-pre-line leading-relaxed">{answer.answerText}</p>
        {answer.officialPoints && answer.officialPoints.length > 1 && (
          <ul className="list-disc pl-5 space-y-1 text-xs text-[var(--text-secondary)]">
            {answer.officialPoints.map((pt, idx) => (
              <li key={idx}>{pt}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export function AIExplanationCard({
  explanation,
  loading,
  onGenerate,
  language,
}: {
  explanation: OfficialAnswerRecord | null;
  loading: boolean;
  onGenerate: () => void;
  language: "English" | "Hindi";
}) {
  return (
    <Card className="border-[var(--color-primary)]/25">
      <CardHeader className="pb-2 pt-4 px-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)]">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Step-by-Step AI Explanation ({language})</span>
          </div>
          <Button size="sm" variant="outline" onClick={onGenerate} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                <span>Explaining...</span>
              </>
            ) : (
              <span>{explanation ? "Regenerate Explanation" : "Explain Step-by-Step"}</span>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-4 space-y-2">
        {explanation ? (
          <>
            <p className="rounded-[var(--radius-sm)] bg-[var(--color-warning-soft)] px-2.5 py-1.5 text-[11px] font-medium text-[var(--color-warning)]">
              {explanation.verificationLabel}
            </p>
            <div className="space-y-2 text-sm text-[var(--text-primary)] font-hindi-safe whitespace-pre-line leading-relaxed">
              <p className="font-medium">{explanation.answerText}</p>
              {explanation.stepByStepExplanation !== explanation.answerText && (
                <p className="text-[var(--text-secondary)]">{explanation.stepByStepExplanation}</p>
              )}
            </div>
          </>
        ) : (
          <p className="text-xs text-[var(--text-secondary)]">
            Click &ldquo;Explain Step-by-Step&rdquo; to generate a marks-adapted CBSE explanation
            grounded in the 2026–27 syllabus. Clearly labeled as AI-generated unless backed by an
            official CBSE marking scheme.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

interface QuestionDetailPanelProps {
  question: ExtractedPYQQuestion | null;
  uid?: string;
  preferredLanguage: "English" | "Hindi";
  isBookmarked: boolean;
  onToggleBookmark: (q: ExtractedPYQQuestion) => void;
  onPracticeSimilar: (q: ExtractedPYQQuestion) => void;
  onSelectQuestion?: (q: ExtractedPYQQuestion) => void;
}

export function QuestionDetailPanel({
  question,
  uid,
  preferredLanguage,
  isBookmarked,
  onToggleBookmark,
  onPracticeSimilar,
  onSelectQuestion,
}: QuestionDetailPanelProps) {
  const [aiExplanationState, setAiExplanationState] = useState<{
    questionId: string;
    answer: OfficialAnswerRecord;
  } | null>(null);
  const [loadingExplain, setLoadingExplain] = useState(false);

  const aiExplanation =
    question && aiExplanationState?.questionId === question.id
      ? aiExplanationState.answer
      : null;

  const related = useMemo(() => {
    if (!question) return [];
    return findRelatedQuestions(question, 4);
  }, [question]);

  if (!question) {
    return (
      <Card className="h-full">
        <CardContent className="flex h-full min-h-[280px] flex-col items-center justify-center p-6 text-center">
          <ClipboardList className="mb-3 h-8 w-8 text-[var(--text-muted)]" aria-hidden="true" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Select any highlighted question
          </p>
          <p className="mt-1 max-w-xs text-xs text-[var(--text-secondary)]">
            Click a highlighted bounding box on the PDF page (or choose from the question list) to
            inspect the official CBSE marking scheme, step-by-step answer, and repeated years.
          </p>
        </CardContent>
      </Card>
    );
  }

  async function handleExplain() {
    if (!question) return;
    setLoadingExplain(true);
    try {
      const res = await fetch("/api/exam-intelligence/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          questionId: question.id,
          language: preferredLanguage,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { answer?: OfficialAnswerRecord };
        if (data.answer) {
          setAiExplanationState({ questionId: question.id, answer: data.answer });
        }
      }
    } finally {
      setLoadingExplain(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="primary">{question.questionNumber}</Badge>
              <Badge variant="default">
                {question.marks} {question.marks === 1 ? "Mark" : "Marks"}
              </Badge>
              <Badge variant="default">{question.questionType}</Badge>
            </div>
            <ResourceSourceBadge status={question.sourceVerification} />
          </div>

          <CardTitle className="mt-2 text-base">
            {question.classLevel} • {question.subjectName} ({question.year} {question.examType})
          </CardTitle>
          <p className="text-xs text-[var(--text-muted)]">
            Chapter: <span className="font-medium text-[var(--text-primary)]">{question.chapter}</span>{" "}
            • Topic: <span className="font-medium text-[var(--text-primary)]">{question.topic}</span>{" "}
            • Page {question.sourcePage}
          </p>
        </CardHeader>

        <CardContent className="space-y-4">
          {question.needsManualReview && (
            <div className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-soft)] p-2.5 text-xs text-[var(--color-warning)]">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                OCR confidence {(question.ocrConfidence * 100).toFixed(0)}%: verify mathematical
                symbols or Devanagari characters directly against the PDF page.
              </span>
            </div>
          )}

          <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] font-hindi-safe">
            {question.questionText}
          </div>

          {question.repeatYears && question.repeatYears.length > 1 && (
            <p className="text-xs font-medium text-[var(--color-primary)]">
              Concept appeared in verified board years: {question.repeatYears.join(", ")}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant={isBookmarked ? "secondary" : "outline"}
              onClick={() => onToggleBookmark(question)}
            >
              {isBookmarked ? (
                <>
                  <BookmarkCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>Saved</span>
                </>
              ) : (
                <>
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                  <span>Save Question</span>
                </>
              )}
            </Button>

            <Button size="sm" onClick={() => onPracticeSimilar(question)}>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Practice Similar Question</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {question.officialAnswer && (
        <OfficialAnswerCard answer={question.officialAnswer} />
      )}

      <AIExplanationCard
        explanation={aiExplanation}
        loading={loadingExplain}
        onGenerate={handleExplain}
        language={preferredLanguage}
      />

      {related.length > 0 && (
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm">Related Previous-Year Questions</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {related.map(({ question: rq, relationship }) => (
              <button
                key={rq.id}
                type="button"
                onClick={() => onSelectQuestion?.(rq)}
                className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] p-2.5 text-left hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[var(--text-muted)]">
                  <span>
                    {rq.year} {rq.examType} • {rq.questionNumber} ({rq.marks}M)
                  </span>
                  <span className="text-[var(--color-primary)]">{relationship}</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-[var(--text-primary)] font-hindi-safe">
                  {rq.questionText}
                </p>
              </button>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
