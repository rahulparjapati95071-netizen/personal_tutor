"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Info,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  ExamChapterDefinition,
  ExamClassLevel,
  ExamSubjectCatalogItem,
  ModelEvaluationSummary,
  PredictedPracticeQuestion,
  PredictionRunReport,
} from "@/lib/exam-intelligence/types";

export function HistoricalFrequencyChart({
  marksDistribution,
}: {
  marksDistribution: Array<{ marks: number; count: number }>;
}) {
  if (marksDistribution.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-[var(--text-muted)]">
        Insufficient chapter-level historical records to plot marks distribution.
      </p>
    );
  }
  const chartData = marksDistribution.map((d) => ({
    label: `${d.marks} Mark${d.marks === 1 ? "" : "s"}`,
    questions: d.count,
  }));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="questions" name="Verified Questions" fill="#4f46e5" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TopicTrendChart({
  yearlyTrend,
}: {
  yearlyTrend: Array<{ year: number; boardCount: number; sqpCount: number }>;
}) {
  if (yearlyTrend.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-[var(--text-muted)]">
        No yearly Main Board / SQP trend points indexed yet for this chapter.
      </p>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={yearlyTrend} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
          <XAxis dataKey="year" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Legend />
          <Line
            type="monotone"
            dataKey="boardCount"
            name="Main Board Qs"
            stroke="#4f46e5"
            strokeWidth={2.5}
            dot={{ r: 4 }}
          />
          <Line
            type="monotone"
            dataKey="sqpCount"
            name="Official SQP Qs"
            stroke="#16a34a"
            strokeWidth={2}
            dot={{ r: 4 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function PredictionEvidencePanel({
  evaluation,
  report,
}: {
  evaluation: ModelEvaluationSummary | null;
  report: PredictionRunReport;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
            <CardTitle className="text-base">
              Model Validation & Chronological Backtesting
            </CardTitle>
          </div>
          <Badge variant="primary">No-Leakage Holdout</Badge>
        </div>
        <CardDescription className="text-xs">
          Evaluated strictly chronologically: trained only on years &lt; Y and tested on year Y.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {evaluation ? (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">Model Precision@5</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">
                  {(evaluation.avgModelPrecisionAt5 * 100).toFixed(1)}%
                </p>
                <p className="text-[10px] text-[var(--text-muted)]">
                  Baseline: {(evaluation.avgBaselinePrecisionAt5 * 100).toFixed(1)}%
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">Recall@5 / F1</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">
                  {(evaluation.avgModelRecallAt5 * 100).toFixed(1)}% /{" "}
                  {(evaluation.avgModelF1At5 * 100).toFixed(1)}%
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">Brier Score</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">
                  {evaluation.avgBrierScore}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                <p className="text-[11px] text-[var(--text-muted)]">Calibration Error</p>
                <p className="text-lg font-bold text-[var(--text-primary)]">
                  {evaluation.avgCalibrationError}
                </p>
              </div>
            </div>
            <p className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-3 text-xs text-[var(--text-secondary)]">
              <strong>Selected Model:</strong> {evaluation.rationale} (Dataset size:{" "}
              {evaluation.datasetSize} extracted subject questions across{" "}
              {evaluation.evaluatedFolds.length} chronological holdout fold(s)).
            </p>
          </>
        ) : (
          <div className="flex items-start gap-2 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <span>
              Chronological backtesting requires at least 2 distinct Main Board years indexed for{" "}
              {report.subjectName}. Showing qualitative syllabus-aligned priority labels and
              historical evidence scores without fabricated probabilities.
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function PredictedQuestionCard({
  item,
  index,
}: {
  item: PredictedPracticeQuestion;
  index: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Card>
      <CardContent className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="primary">Practice #{index + 1}</Badge>
            <Badge variant="warning">{item.priorityLabel}</Badge>
            <Badge variant="default">{item.questionType}</Badge>
            <Badge variant="default">
              {item.suggestedMarks} {item.suggestedMarks === 1 ? "Mark" : "Marks"}
            </Badge>
          </div>
          <span className="text-xs font-semibold text-[var(--text-secondary)]">
            {item.calibratedProbability !== null
              ? `Calibrated recurrence score: ${(item.calibratedProbability * 100).toFixed(0)}%`
              : `Evidence Score: ${item.evidenceScore}/100`}
          </span>
        </div>

        <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] font-hindi-safe">
          {item.questionText}
        </p>

        <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] px-3 py-2 text-xs text-[var(--text-secondary)]">
          <span className="font-semibold text-[var(--text-primary)]">Historical Evidence:</span>{" "}
          {item.historicalEvidence}
          {item.verifiedYears.length > 0 && (
            <span className="ml-1 font-medium text-[var(--color-primary)]">
              [Verified Years: {item.verifiedYears.join(", ")}]
            </span>
          )}
          <span className="block mt-1 text-[11px] text-[var(--text-muted)]">
            {item.calibrationNote}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline cursor-pointer"
        >
          {open ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Hide Answer & Marking Steps</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>View AI Practice Answer & Steps</span>
            </>
          )}
        </button>

        {open && (
          <div className="space-y-2 rounded-[var(--radius-md)] border border-[var(--color-primary)]/20 bg-[var(--bg-main)] p-3 text-xs leading-relaxed font-hindi-safe">
            <p className="text-[11px] font-semibold text-[var(--color-warning)]">
              AI-generated practice solution — not an official CBSE answer key.
            </p>
            <p className="font-semibold text-[var(--text-primary)]">{item.answer}</p>
            <p className="whitespace-pre-line text-[var(--text-secondary)]">
              {item.stepByStepExplanation}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface PredictionReportProps {
  classLevel: ExamClassLevel;
  subject: ExamSubjectCatalogItem;
  medium: "English" | "Hindi";
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  uid?: string;
  report: PredictionRunReport | null;
  onReportGenerated: (report: PredictionRunReport) => void;
  onStartPredictedTest: (questions: PredictedPracticeQuestion[]) => void;
}

export function PredictionReport({
  classLevel,
  subject,
  medium,
  selectedChapterId,
  onSelectChapter,
  uid,
  report,
  onReportGenerated,
  onStartPredictedTest,
}: PredictionReportProps) {
  const activeChapters: ExamChapterDefinition[] = subject.chapters.filter(
    (c) => c.syllabusStatus !== "removed_from_2026_27"
  );
  const [topicFilter, setTopicFilter] = useState("");
  const [requestedCount, setRequestedCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/exam-intelligence/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uid,
          classLevel,
          subjectId: subject.id,
          chapterId: selectedChapterId || activeChapters[0]?.id,
          topicFilter: topicFilter.trim() || undefined,
          medium,
          requestedCount,
          useAiSynthesis: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate prediction report.");
        return;
      }
      onReportGenerated(data as PredictionRunReport);
    } catch {
      setError("Network error while running prediction engine.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Configuration Form */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-lg">
                AI Board Exam Predictor 2027 ({classLevel} — {subject.name})
              </CardTitle>
              <CardDescription>
                Combines verified historical board trends, SQP alignment, and the 2026–27 CBSE
                syllabus.
              </CardDescription>
            </div>
            <Badge variant="primary">2026–27 Syllabus Aligned</Badge>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="grid gap-3 sm:grid-cols-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="pred-chapter"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Chapter (Active 2026–27)
              </label>
              <select
                id="pred-chapter"
                value={selectedChapterId}
                onChange={(e) => onSelectChapter(e.target.value)}
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                {activeChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.number}: {ch.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="pred-topic"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Optional Topic Filter
              </label>
              <input
                id="pred-topic"
                type="text"
                value={topicFilter}
                onChange={(e) => setTopicFilter(e.target.value)}
                placeholder="e.g., Discriminant"
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="pred-count"
                className="mb-1 block text-xs font-semibold text-[var(--text-muted)]"
              >
                Questions (1–30)
              </label>
              <input
                id="pred-count"
                type="number"
                min={1}
                max={30}
                value={requestedCount}
                onChange={(e) =>
                  setRequestedCount(Math.max(1, Math.min(30, Number(e.target.value) || 10)))
                }
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-4 pt-1">
              <p className="text-xs text-[var(--text-muted)]">
                Medium: <strong>{medium}</strong> • Main Board data kept strictly separate from
                SQPs
              </p>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Analyzing Patterns...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate 2027 Prediction Report</span>
                  </>
                )}
              </Button>
            </div>
          </form>

          {error && (
            <p className="mt-3 text-xs font-medium text-[var(--color-error)]">{error}</p>
          )}
        </CardContent>
      </Card>

      {report && (
        <>
          <div className="flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-[var(--color-warning)]/30 bg-[var(--color-warning-soft)] p-3.5 text-xs text-[var(--color-warning)]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{report.disclaimer}</span>
          </div>

          {/* Analytics Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Marks Distribution (Verified Records)</CardTitle>
                <CardDescription className="text-xs">
                  Computed from {report.historicalRecordCount} indexed chapter question(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <HistoricalFrequencyChart marksDistribution={report.marksDistribution} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">
                  Yearly Trend (Main Board vs Official SQP)
                </CardTitle>
                <CardDescription className="text-xs">
                  Board years: {report.boardYearsCovered.join(", ") || "None"} • SQP years:{" "}
                  {report.sqpYearsCovered.join(", ") || "None"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <TopicTrendChart yearlyTrend={report.yearlyTrend} />
              </CardContent>
            </Card>
          </div>

          {/* Chronological Backtest Panel */}
          <PredictionEvidencePanel evaluation={report.modelEvaluation} report={report} />

          {/* Top Recurring Concepts */}
          {report.topRecurringConcepts.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">Frequently Tested 2026–27 Concepts</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {report.topRecurringConcepts.slice(0, 6).map((c) => (
                  <div
                    key={c.conceptId}
                    className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3 text-xs"
                  >
                    <p className="font-semibold text-[var(--text-primary)]">{c.topic}</p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      Main Board years:{" "}
                      {c.distinctBoardYears.length > 0
                        ? c.distinctBoardYears.join(", ")
                        : "SQP only"}{" "}
                      • Avg {c.averageMarks}M
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--color-primary)]">
                      Recency score: {c.recencyWeightedScore} • Formats:{" "}
                      {c.dominantTypes.join(", ")}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Predicted Practice Questions List */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                2027 Syllabus-Aligned Practice Questions ({report.predictedQuestions.length})
              </h3>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onStartPredictedTest(report.predictedQuestions)}
              >
                Use These in Practice Test
              </Button>
            </div>
            <div className="space-y-3">
              {report.predictedQuestions.map((q, idx) => (
                <PredictedQuestionCard key={q.id} item={q} index={idx} />
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
