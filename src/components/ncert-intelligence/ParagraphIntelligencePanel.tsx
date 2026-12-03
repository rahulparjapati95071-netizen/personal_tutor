"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  BookX,
  CheckCircle2,
  ExternalLink,
  Flag,
  GraduationCap,
  Loader2,
  MessageSquareText,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ExtractedPYQQuestion, OfficialAnswerRecord } from "@/lib/exam-intelligence/types";
import { saveMistakeEntry } from "@/lib/learning/mistake-book";
import { cn } from "@/lib/utils";
import type {
  ParagraphIntelligencePayload,
  ParagraphQuestionMapping,
} from "@/services/exam-intelligence/types";

interface ParagraphIntelligencePanelProps {
  payload: ParagraphIntelligencePayload | null;
  loading: boolean;
  error: string | null;
  uid?: string;
  getAuthToken?: () => Promise<string | null>;
  bookmarkedQuestionIds: Set<string>;
  onToggleSaveQuestion: (q: ExtractedPYQQuestion) => void;
  onCloseMobile?: () => void;
}

export function ParagraphIntelligencePanel({
  payload,
  loading,
  error,
  uid,
  getAuthToken,
  bookmarkedQuestionIds,
  onToggleSaveQuestion,
  onCloseMobile,
}: ParagraphIntelligencePanelProps) {
  const [selectedMapping, setSelectedMapping] = useState<ParagraphQuestionMapping | null>(null);
  const [answerLoading, setAnswerLoading] = useState(false);
  const [resolvedAnswer, setResolvedAnswer] = useState<OfficialAnswerRecord | null>(null);
  const [similarQuestions, setSimilarQuestions] = useState<
    Array<{ question: ExtractedPYQQuestion; similarity: number; relationship: string }>
  >([]);
  const [actionToast, setActionToast] = useState<string | null>(null);
  const [reportText, setReportText] = useState("");
  const [reportingId, setReportingId] = useState<string | null>(null);

  async function openQuestionDetail(mapping: ParagraphQuestionMapping) {
    setSelectedMapping(mapping);
    setResolvedAnswer(mapping.question.officialAnswer ?? null);
    setAnswerLoading(true);
    try {
      const res = await fetch(
        `/api/pyq/questions/${encodeURIComponent(mapping.question.id)}/answer?language=${encodeURIComponent(
          payload?.paragraph.language || "English"
        )}`
      );
      if (res.ok) {
        const json = await res.json();
        setResolvedAnswer(json.resolvedAnswer || json.officialAnswer || null);
        setSimilarQuestions(json.similarQuestions || []);
      }
    } catch {
      // Keep any inline officialAnswer
    } finally {
      setAnswerLoading(false);
    }
  }

  async function handleAddMistake(q: ExtractedPYQQuestion) {
    if (!uid) {
      setActionToast("Sign in to save to your Mistake Book.");
      return;
    }
    await saveMistakeEntry(uid, {
      question: q.questionText,
      studentAnswer: "Reviewed from NCERT Paragraph Intelligence",
      correctAnswer:
        resolvedAnswer?.answerText || q.officialAnswer?.answerText || "Review official marking scheme",
      errorCategory: "Conceptual mistake",
      subject: q.subjectName,
      chapter: q.chapter,
      topic: q.topic,
      recommendedCorrection:
        resolvedAnswer?.stepByStepExplanation ||
        "Practise step-wise NCERT points matching CBSE marking scheme.",
      revisionStatus: "needs_revision",
      source: "pyq_practice",
    });
    setActionToast("Added to your Personal Mistake Book & Spaced Revision queue.");
    setTimeout(() => setActionToast(null), 3500);
  }

  async function handleReportMapping(mapping: ParagraphQuestionMapping) {
    if (!reportText.trim() || reportText.trim().length < 5) return;
    try {
      const token = getAuthToken ? await getAuthToken() : null;
      const res = await fetch("/api/ncert/report-mapping", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          paragraphId: mapping.paragraphId,
          questionId: mapping.question.id,
          chapterId: mapping.question.chapterId,
          reason: reportText.trim(),
        }),
      });
      if (res.ok) {
        setActionToast("Mapping feedback submitted for Admin review.");
        setReportingId(null);
        setReportText("");
      } else {
        setActionToast("Sign in required to submit mapping review feedback.");
      }
    } catch {
      setActionToast("Unable to submit feedback right now.");
    }
    setTimeout(() => setActionToast(null), 3500);
  }

  return (
    <div className="flex h-full flex-col rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]">
      <div className="flex items-center justify-between border-b border-[var(--border-default)] px-4 py-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--color-primary)]">
            Paragraph Intelligence
          </p>
          <p className="text-[11px] text-[var(--text-muted)]">
            Linked CBSE PYQs, Marking Schemes & AI Analysis
          </p>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close panel"
            className="cursor-pointer rounded-md p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4 max-h-[760px]">
        {actionToast && (
          <div className="rounded-[var(--radius-md)] border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            {actionToast}
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center gap-2 py-12 text-xs text-[var(--text-secondary)]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
            <span>Mapping NCERT concept to CBSE board archives...</span>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-[var(--radius-md)] border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
            <AlertCircle className="mr-1.5 inline h-4 w-4" />
            {error}
          </div>
        )}

        {!loading && !error && !payload && (
          <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-subtle)]/50 p-6 text-center">
            <Sparkles className="mx-auto mb-2 h-6 w-6 text-[var(--color-primary)]" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Click any NCERT paragraph to inspect past CBSE questions
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              See exact board years, marks, question types, official marking schemes, and why CBSE tests that concept.
            </p>
          </div>
        )}

        {!loading && payload && (
          <>
            {/* Selected NCERT Concept Card */}
            <section className="rounded-[var(--radius-lg)] border border-indigo-200 bg-indigo-50/60 p-3.5 dark:border-indigo-800/60 dark:bg-indigo-950/25">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                  Selected NCERT Concept
                </span>
                <Badge variant="primary">{payload.paragraph.language}</Badge>
              </div>
              <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                {payload.chapterName} • {payload.paragraph.sectionNumber} {payload.paragraph.sectionTitle}
              </p>
              {payload.matchedConcepts.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {payload.matchedConcepts.map((c) => (
                    <span
                      key={c.conceptId}
                      className="rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-medium text-indigo-900 shadow-2xs dark:bg-slate-900 dark:text-indigo-200"
                    >
                      {payload.paragraph.language === "Hindi" && c.topicNameHi
                        ? c.topicNameHi
                        : c.topicName}
                    </span>
                  ))}
                </div>
              )}
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)] font-hindi-safe">
                “{payload.paragraph.textContent}”
              </p>
            </section>

            {/* AI Concept-to-Question Relationship Explanation */}
            <section className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-subtle)]/50 p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  Concept–PYQ Relationship
                </span>
                <Badge variant={payload.explanationSource === "gemini_ai" ? "primary" : "default"}>
                  {payload.explanationSource === "gemini_ai"
                    ? "AI Explanation"
                    : "Evidence Summary"}
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                {payload.aiRelationshipExplanation}
              </p>
              {payload.importantKeywords.length > 0 && (
                <div className="flex flex-wrap items-center gap-1 pt-1">
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    Keywords:
                  </span>
                  {payload.importantKeywords.slice(0, 5).map((kw) => (
                    <span
                      key={kw}
                      className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] border border-[var(--border-default)]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              )}
            </section>

            {/* Historical CBSE Questions Timeline/Table */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Historical CBSE Questions ({payload.mappedQuestions.length})
                </h3>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Click row for marking scheme
                </span>
              </div>

              {payload.mappedQuestions.length === 0 ? (
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)]/40 p-4 text-xs text-[var(--text-secondary)]">
                  No verified historical CBSE question in the indexed archive directly mapped to this paragraph yet. Try a highlighted concept paragraph or open{" "}
                  <Link
                    href="/ncert-intelligence/predictor"
                    className="font-semibold text-[var(--color-primary)] underline"
                  >
                    Chapter Predictor
                  </Link>
                  .
                </div>
              ) : (
                <div className="space-y-2">
                  {payload.mappedQuestions.map((m) => {
                    const isActive = selectedMapping?.mappingId === m.mappingId;
                    const isSaved = bookmarkedQuestionIds.has(m.question.id);
                    return (
                      <div
                        key={m.mappingId}
                        onClick={() => openQuestionDetail(m)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            openQuestionDetail(m);
                          }
                        }}
                        className={cn(
                          "cursor-pointer rounded-[var(--radius-md)] border p-3 transition-all",
                          isActive
                            ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                            : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="primary">{m.question.year}</Badge>
                            <Badge variant="default">{m.question.marks}M</Badge>
                            <Badge variant="default">{m.question.questionType}</Badge>
                            {m.crossLingual && (
                              <Badge variant="warning">
                                {m.originalLanguage} Original
                              </Badge>
                            )}
                          </div>
                          <Badge
                            variant={
                              m.verificationStatus === "verified"
                                ? "success"
                                : m.verificationStatus === "ai_suggested"
                                  ? "primary"
                                  : "warning"
                            }
                          >
                            {m.verificationStatus === "verified"
                              ? "Verified"
                              : m.verificationStatus === "ai_suggested"
                                ? "AI Suggested"
                                : "Needs Review"}
                          </Badge>
                        </div>

                        <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                          {m.question.questionText}
                        </p>

                        <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                          <span>
                            {m.question.examType} • Code {m.question.paperCode} • Score{" "}
                            {Math.round(m.mappingScore * 100)}%
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSaveQuestion(m.question);
                            }}
                            aria-label="Save question"
                            className="cursor-pointer rounded p-0.5 hover:text-[var(--color-primary)]"
                          >
                            {isSaved ? (
                              <BookmarkCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                            ) : (
                              <Bookmark className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Detailed Question Answer & Official Marking Scheme Panel */}
            {selectedMapping && (
              <section className="rounded-[var(--radius-lg)] border-2 border-[var(--color-primary)]/40 bg-[var(--bg-surface)] p-4 shadow-sm space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[var(--color-primary)]">
                      {selectedMapping.question.year} {selectedMapping.question.examType} •{" "}
                      {selectedMapping.question.questionNumber} ({selectedMapping.question.marks} Marks)
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Paper {selectedMapping.question.paperCode} • Page{" "}
                      {selectedMapping.question.sourcePage} • {selectedMapping.matchExplanation}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMapping(null)}
                    className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <p className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-xs leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                  {selectedMapping.question.questionText}
                </p>

                {answerLoading ? (
                  <div className="flex items-center gap-2 py-4 text-xs text-[var(--text-secondary)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                    <span>Loading official marking scheme & step-by-step solution...</span>
                  </div>
                ) : resolvedAnswer ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      {resolvedAnswer.sourceType === "official_marking_scheme" ? (
                        <Badge variant="success">
                          <CheckCircle2 className="h-3 w-3" /> Official CBSE Marking Scheme
                        </Badge>
                      ) : (
                        <Badge variant="primary">
                          <Sparkles className="h-3 w-3" /> AI-Generated Step-by-Step Explanation
                        </Badge>
                      )}
                    </div>

                    {resolvedAnswer.officialPoints && resolvedAnswer.officialPoints.length > 0 && (
                      <ul className="space-y-1 rounded-[var(--radius-md)] border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/25 dark:text-emerald-200">
                        {resolvedAnswer.officialPoints.map((pt, i) => (
                          <li key={i} className="leading-relaxed">
                            • {pt}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-xs leading-relaxed text-[var(--text-secondary)] whitespace-pre-wrap font-hindi-safe">
                      {resolvedAnswer.stepByStepExplanation || resolvedAnswer.answerText}
                    </div>
                  </div>
                ) : null}

                {payload.commonMistakes.length > 0 && (
                  <div className="rounded-[var(--radius-md)] border border-amber-200 bg-amber-50/60 p-2.5 text-[11px] text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/25 dark:text-amber-200">
                    <p className="font-semibold">Common Mistakes to Avoid:</p>
                    <ul className="mt-1 space-y-0.5">
                      {payload.commonMistakes.map((m, i) => (
                        <li key={i}>• {m}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {similarQuestions.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">
                      Similar Historical Questions:
                    </p>
                    {similarQuestions.slice(0, 2).map((sim) => (
                      <p
                        key={sim.question.id}
                        className="truncate rounded border border-[var(--border-default)] px-2 py-1 text-[11px] text-[var(--text-secondary)]"
                      >
                        [{sim.question.year} • {sim.question.marks}M] {sim.question.questionText}
                      </p>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleSaveQuestion(selectedMapping.question)}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    <span>
                      {bookmarkedQuestionIds.has(selectedMapping.question.id)
                        ? "Saved"
                        : "Save Question"}
                    </span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAddMistake(selectedMapping.question)}
                  >
                    <BookX className="h-3.5 w-3.5" />
                    <span>Mistake Book</span>
                  </Button>
                  <Link
                    href={`/answer-evaluator?question=${encodeURIComponent(
                      selectedMapping.question.questionText.slice(0, 300)
                    )}&marks=${selectedMapping.question.marks}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-2.5 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]"
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Practice Question</span>
                  </Link>
                  <Link
                    href={`/teacher?prompt=${encodeURIComponent(
                      `Explain this CBSE ${selectedMapping.question.year} (${selectedMapping.question.marks}M) question from ${payload.chapterName}: ${selectedMapping.question.questionText.slice(0, 240)}`
                    )}`}
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <MessageSquareText className="h-3.5 w-3.5" />
                    <span>Ask AI Teacher</span>
                  </Link>
                  <Link
                    href="/exam-intelligence"
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Original Paper</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      setReportingId((prev) =>
                        prev === selectedMapping.mappingId ? null : selectedMapping.mappingId
                      )
                    }
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[var(--radius-md)] px-2 text-[11px] text-[var(--text-muted)] hover:text-red-600"
                  >
                    <Flag className="h-3 w-3" />
                    <span>Report Mapping</span>
                  </button>
                </div>

                {reportingId === selectedMapping.mappingId && (
                  <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-2.5">
                    <textarea
                      value={reportText}
                      onChange={(e) => setReportText(e.target.value)}
                      rows={2}
                      placeholder="Describe why this paragraph-question mapping looks incorrect..."
                      className="w-full rounded border border-[var(--border-default)] bg-[var(--bg-surface)] p-2 text-xs text-[var(--text-primary)]"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setReportingId(null)}
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => handleReportMapping(selectedMapping)}
                      >
                        Submit Feedback
                      </Button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
