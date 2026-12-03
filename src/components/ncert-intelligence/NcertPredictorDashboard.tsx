"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Info,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getActive2027Chapters,
  getSubjectsForExamClass,
  SYLLABUS_VERSION_2027,
} from "@/lib/exam-intelligence/curriculum-2027";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";
import type {
  AcademicSessionId,
  NcertChapterAnalysisReport,
  NcertMedium,
} from "@/services/exam-intelligence/types";

export function NcertPredictorDashboard() {
  const { profile } = useAuth();
  const searchParams = useSearchParams();

  const paramClass = searchParams.get("class");
  const initialClass: ExamClassLevel =
    paramClass === "Class 12" || profile?.preferences.classLevel === "Class 12"
      ? "Class 12"
      : "Class 10";

  const [classLevel, setClassLevel] = useState<ExamClassLevel>(initialClass);
  const [session] = useState<AcademicSessionId>(SYLLABUS_VERSION_2027);
  const subjects = useMemo(() => getSubjectsForExamClass(classLevel), [classLevel]);

  const [subjectId, setSubjectId] = useState<string>(
    searchParams.get("subject") ||
      (initialClass === "Class 12" ? "c12-physics" : "c10-math-standard")
  );
  const activeSubject = useMemo(
    () => subjects.find((s) => s.id === subjectId) || subjects[0],
    [subjects, subjectId]
  );

  const chapters = useMemo(
    () => (activeSubject ? getActive2027Chapters(activeSubject.id) : []),
    [activeSubject]
  );
  const [chapterId, setChapterId] = useState<string>(searchParams.get("chapter") || "");
  const activeChapterId = useMemo(() => {
    if (chapterId && chapters.some((c) => c.id === chapterId)) return chapterId;
    return chapters[0]?.id || "";
  }, [chapterId, chapters]);

  const [medium, setMedium] = useState<NcertMedium>(
    searchParams.get("medium") === "Hindi" ? "Hindi" : "English"
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<NcertChapterAnalysisReport | null>(null);
  const [expandedSolutions, setExpandedSolutions] = useState<Set<string>>(new Set());

  const fetchAnalysis = useCallback(async (withAiSynthesis: boolean) => {
    if (!activeSubject || !activeChapterId) return null;
    const endpoint = withAiSynthesis
      ? "/api/intelligence/predict"
      : "/api/intelligence/analyse-chapter";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        classLevel,
        academicSession: session,
        subjectId: activeSubject.id,
        chapterId: activeChapterId,
        medium,
        requestedCount: 8,
        useAiSynthesis: withAiSynthesis,
      }),
    });
    const json = await res.json();
    return { ok: res.ok, json };
  }, [activeSubject, activeChapterId, classLevel, session, medium]);

  async function runAnalysis(withAiSynthesis: boolean) {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchAnalysis(withAiSynthesis);
      if (!result) return;
      if (!result.ok) {
        setError(result.json.error || "Unable to analyse chapter.");
      } else {
        setReport(result.json as NcertChapterAnalysisReport);
      }
    } catch {
      setError("Network error while running chapter prediction.");
    } finally {
      setLoading(false);
    }
  }

  // Run initial statistical baseline analysis automatically on selection
  useEffect(() => {
    let cancelled = false;
    fetchAnalysis(false)
      .then((result) => {
        if (cancelled || !result) return;
        if (result.ok) {
          setReport(result.json as NcertChapterAnalysisReport);
          setError(null);
        } else {
          setError(result.json.error || "Unable to analyse chapter.");
        }
      })
      .catch(() => {
        if (!cancelled) setError("Network error while running chapter prediction.");
      });
    return () => {
      cancelled = true;
    };
  }, [fetchAnalysis]);

  function toggleSolution(id: string) {
    setExpandedSolutions((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-xs)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Link
              href="/ncert-intelligence"
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--color-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Interactive NCERT Reader</span>
            </Link>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Next Board Exam Predictor & Chapter Pattern Engine
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-secondary)]">
              Chronologically validated CBSE PYQ frequency, recency, marks distribution, and AI-assisted practice recommendations.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => runAnalysis(true)}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>Analyse Chapter & Generate Predictions</span>
          </Button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Class
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1">
              {(["Class 10", "Class 12"] as ExamClassLevel[]).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setClassLevel(cls);
                    const next = getSubjectsForExamClass(cls);
                    setSubjectId(next[0]?.id || "");
                    setChapterId("");
                  }}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-sm)] py-1.5 text-xs font-semibold",
                    classLevel === cls
                      ? "bg-[var(--color-primary)] text-white"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Subject ({session})
            </label>
            <select
              value={activeSubject?.id || ""}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setChapterId("");
              }}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)]"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Chapter
            </label>
            <select
              value={activeChapterId}
              onChange={(e) => setChapterId(e.target.value)}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] font-hindi-safe"
            >
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Ch {c.number}: {medium === "Hindi" && c.nameHi ? c.nameHi : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-[var(--text-muted)]">
              Medium
            </label>
            <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1">
              {(["English", "Hindi"] as NcertMedium[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMedium(m)}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-sm)] py-1.5 text-xs font-semibold",
                    medium === m
                      ? "bg-[var(--bg-surface)] text-[var(--color-primary)]"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {m === "Hindi" ? "हिन्दी" : "English"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {error && (
        <div className="rounded-[var(--radius-lg)] border border-red-300 bg-red-50 p-4 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
          {error}
        </div>
      )}

      {report && (
        <>
          {/* Honest Academic Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-[var(--radius-lg)] border border-indigo-200 bg-indigo-50/70 px-4 py-3 text-xs text-indigo-950 dark:border-indigo-800/60 dark:bg-indigo-950/30 dark:text-indigo-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
            <p>{report.honestNotice}</p>
          </div>

          {/* Warnings */}
          {report.missingDataWarnings.length > 0 && (
            <div className="space-y-1.5 rounded-[var(--radius-lg)] border border-amber-300/70 bg-amber-50/70 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
              {report.missingDataWarnings.map((w, i) => (
                <div key={i} className="flex items-start gap-2">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {/* A. Chapter Analysis Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Verified Historical Questions</CardDescription>
                <CardTitle className="text-2xl">{report.totalVerifiedQuestions}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[var(--text-secondary)]">
                Hygiene-verified CBSE records in {report.chapterName}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Board Years Covered</CardDescription>
                <CardTitle className="text-lg">
                  {report.boardYearsCovered.length > 0
                    ? report.boardYearsCovered.join(", ")
                    : "None indexed"}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[var(--text-secondary)]">
                SQP years: {report.sqpYearsCovered.join(", ") || "None"}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>2026–27 Syllabus Status</CardDescription>
                <CardTitle className="text-base">Aligned & Active</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[var(--text-secondary)] line-clamp-2">
                {report.syllabusRelevanceNote}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active Ranking Model</CardDescription>
                <CardTitle className="text-base">{report.activeModelId}</CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-[var(--text-secondary)]">
                Selected via chronological no-leakage backtesting
              </CardContent>
            </Card>
          </div>

          {/* Charts: Marks & Yearly Distribution */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="h-4 w-4 text-[var(--color-primary)]" />
                  Marks Distribution
                </CardTitle>
                <CardDescription>Question counts by CBSE marks weightage</CardDescription>
              </CardHeader>
              <CardContent className="h-56">
                {report.marksDistribution.length === 0 ? (
                  <p className="pt-12 text-center text-xs text-[var(--text-muted)]">
                    Insufficient chapter PYQ rows for marks chart.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={report.marksDistribution.map((d) => ({
                        name: `${d.marks}M`,
                        count: d.count,
                      }))}
                    >
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="name" fontSize={12} />
                      <YAxis fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BookOpen className="h-4 w-4 text-[var(--color-primary)]" />
                  Question Format Mix
                </CardTitle>
                <CardDescription>Distribution across MCQ, SA, LA & Competency items</CardDescription>
              </CardHeader>
              <CardContent className="h-56">
                {report.questionTypeDistribution.length === 0 ? (
                  <p className="pt-12 text-center text-xs text-[var(--text-muted)]">
                    Insufficient chapter PYQ rows for format breakdown.
                  </p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={report.questionTypeDistribution}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                      <XAxis dataKey="type" fontSize={11} />
                      <YAxis fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#0ea5e9" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {/* B. Topic Priority Ranking Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Topic Priority Ranking</CardTitle>
              <CardDescription>
                Ranked using real historical appearances, recency, and 2026–27 syllabus alignment
              </CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[var(--border-default)] text-[var(--text-muted)]">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Topic</th>
                    <th className="py-2 px-3 font-semibold">Historical Evidence</th>
                    <th className="py-2 px-3 font-semibold">Avg Marks</th>
                    <th className="py-2 px-3 font-semibold">Priority</th>
                    <th className="py-2 pl-3 font-semibold">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-default)]">
                  {report.topicPriorities.map((tp) => (
                    <tr key={tp.conceptId}>
                      <td className="py-2.5 pr-3 font-medium text-[var(--text-primary)] font-hindi-safe">
                        {tp.topic}
                      </td>
                      <td className="py-2.5 px-3 text-[var(--text-secondary)]">
                        {tp.historicalAppearances} appearance(s)
                        {tp.yearsAppeared.length > 0 && ` (${tp.yearsAppeared.join(", ")})`}
                      </td>
                      <td className="py-2.5 px-3 font-mono">{tp.avgMarks}M</td>
                      <td className="py-2.5 px-3">
                        <Badge
                          variant={
                            tp.priority === "High"
                              ? "warning"
                              : tp.priority === "Medium"
                                ? "primary"
                                : "default"
                          }
                        >
                          {tp.priority}
                        </Badge>
                      </td>
                      <td className="py-2.5 pl-3">
                        <Badge
                          variant={
                            tp.confidenceLabel === "Model validated"
                              ? "success"
                              : tp.confidenceLabel === "Limited data"
                                ? "default"
                                : "warning"
                          }
                        >
                          {tp.confidenceLabel}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>

          {/* C. Predicted Practice Questions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                Recommended Practice Questions ({report.predictedPracticeQuestions.length})
              </CardTitle>
              <CardDescription>
                Every item below is explicitly labelled as AI-generated practice aligned to historical patterns—never an official CBSE paper.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {report.predictedPracticeQuestions.map((pq, idx) => {
                const isOpen = expandedSolutions.has(pq.id);
                return (
                  <div
                    key={pq.id}
                    className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-subtle)]/40 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="primary">Practice #{idx + 1}</Badge>
                        <Badge variant="default">{pq.suggestedMarks} Marks</Badge>
                        <Badge variant="default">{pq.questionType}</Badge>
                        <Badge variant="default">{pq.difficulty}</Badge>
                        <Badge
                          variant={
                            pq.evidenceLabel === "High historical priority"
                              ? "warning"
                              : "default"
                          }
                        >
                          {pq.evidenceLabel}
                        </Badge>
                      </div>
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-200">
                        {pq.officialDisclaimer}
                      </span>
                    </div>

                    <p className="text-sm font-medium leading-relaxed text-[var(--text-primary)] font-hindi-safe">
                      {pq.questionText}
                    </p>

                    <p className="text-xs text-[var(--text-secondary)]">
                      <strong>Why recommended:</strong> {pq.recommendationReason}{" "}
                      {pq.supportingYears.length > 0 &&
                        `• Supporting board years: ${pq.supportingYears.join(", ")}`}{" "}
                      • Model: <span className="font-mono">{pq.modelVersion}</span>
                    </p>

                    <button
                      type="button"
                      onClick={() => toggleSolution(pq.id)}
                      className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      {isOpen ? (
                        <>
                          <ChevronUp className="h-3.5 w-3.5" /> Hide Suggested Solution
                        </>
                      ) : (
                        <>
                          <ChevronDown className="h-3.5 w-3.5" /> View Suggested Solution
                        </>
                      )}
                    </button>

                    {isOpen && (
                      <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3 text-xs leading-relaxed text-[var(--text-secondary)] space-y-1.5 font-hindi-safe">
                        <p className="font-semibold text-[var(--text-primary)]">
                          Answer: {pq.answer}
                        </p>
                        <p className="whitespace-pre-wrap">{pq.stepByStepExplanation}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </CardContent>
          </Card>

          {/* D. Chronological Backtesting Transparency */}
          {report.modelPerformance && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Cpu className="h-4 w-4 text-[var(--color-primary)]" />
                  Chronological ML & Deep Learning Backtest Benchmark
                </CardTitle>
                <CardDescription>
                  {report.modelPerformance.selectionSummary}
                </CardDescription>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[var(--border-default)] text-[var(--text-muted)]">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Model</th>
                      <th className="py-2 px-3 font-semibold">Family</th>
                      <th className="py-2 px-3 font-semibold">Precision@5</th>
                      <th className="py-2 px-3 font-semibold">Precision@10</th>
                      <th className="py-2 px-3 font-semibold">Recall@5</th>
                      <th className="py-2 px-3 font-semibold">Brier Score</th>
                      <th className="py-2 pl-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-default)]">
                    {report.modelPerformance.models.map((m) => (
                      <tr key={m.modelId}>
                        <td className="py-2 pr-3 font-semibold text-[var(--text-primary)]">
                          {m.displayName}
                        </td>
                        <td className="py-2 px-3 text-[var(--text-secondary)]">{m.family}</td>
                        <td className="py-2 px-3 font-mono">{m.precisionAt5}</td>
                        <td className="py-2 px-3 font-mono">{m.precisionAt10}</td>
                        <td className="py-2 px-3 font-mono">{m.recallAt5}</td>
                        <td className="py-2 px-3 font-mono">{m.brierScore}</td>
                        <td className="py-2 pl-3">
                          <Badge
                            variant={
                              m.status === "production"
                                ? "success"
                                : m.status === "experimental"
                                  ? "warning"
                                  : "default"
                            }
                          >
                            {m.status === "production" ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" /> Production
                              </>
                            ) : (
                              m.status
                            )}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
