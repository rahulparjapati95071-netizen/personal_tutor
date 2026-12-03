"use client";

import React, { useMemo, useState } from "react";
import { Repeat, Search, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { searchChaptersAndTopics } from "@/lib/exam-intelligence/curriculum-2027";
import {
  analyzeChapterRepeats,
  queryChapterQuestions,
} from "@/lib/exam-intelligence/question-store";
import type {
  CBSEQuestionType,
  ExamChapterDefinition,
  ExamClassLevel,
  ExamSubjectCatalogItem,
  ExtractedPYQQuestion,
} from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";
import { QuestionDetailPanel } from "./QuestionDetailPanel";
import { ResourceSourceBadge } from "./ResourceSourceBadge";

interface ChapterExplorerProps {
  classLevel: ExamClassLevel;
  subject: ExamSubjectCatalogItem;
  medium: "English" | "Hindi";
  selectedChapterId: string;
  onSelectChapter: (chapterId: string) => void;
  uid?: string;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (q: ExtractedPYQQuestion) => void;
  onPracticeSimilar: (q: ExtractedPYQQuestion) => void;
  onOpenPredictorForChapter: (chapterId: string) => void;
}

const QUESTION_TYPES: CBSEQuestionType[] = [
  "MCQ",
  "Assertion-Reason",
  "Very Short Answer",
  "Short Answer",
  "Long Answer",
  "Case-Based",
  "Competency-Based",
];

export function ChapterExplorer({
  classLevel,
  subject,
  medium,
  selectedChapterId,
  onSelectChapter,
  uid,
  bookmarkedIds,
  onToggleBookmark,
  onPracticeSimilar,
  onOpenPredictorForChapter,
}: ChapterExplorerProps) {
  const [chapterQuery, setChapterQuery] = useState("");
  const [questionQuery, setQuestionQuery] = useState("");
  const [marksFilter, setMarksFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [examTypeFilter, setExamTypeFilter] = useState<string>("all");
  const [selectedQuestion, setSelectedQuestion] = useState<ExtractedPYQQuestion | null>(null);

  const matchingChapters = useMemo(() => {
    const res = searchChaptersAndTopics({
      classLevel,
      subjectId: subject.id,
      query: chapterQuery,
    });
    return res.map((r) => r.chapter);
  }, [classLevel, subject.id, chapterQuery]);

  const activeChapter: ExamChapterDefinition | undefined = useMemo(() => {
    return (
      subject.chapters.find((c) => c.id === selectedChapterId) ||
      matchingChapters[0] ||
      subject.chapters[0]
    );
  }, [subject.chapters, selectedChapterId, matchingChapters]);

  const allChapterQuestions = useMemo(() => {
    if (!activeChapter) return [];
    return queryChapterQuestions({
      classLevel,
      subjectId: subject.id,
      chapterId: activeChapter.id,
    });
  }, [classLevel, subject.id, activeChapter]);

  const filteredQuestions = useMemo(() => {
    return queryChapterQuestions({
      classLevel,
      subjectId: subject.id,
      chapterId: activeChapter?.id,
      marks: marksFilter === "all" ? undefined : Number(marksFilter),
      questionType:
        typeFilter === "all" ? undefined : (typeFilter as CBSEQuestionType),
      examType: examTypeFilter === "all" ? undefined : examTypeFilter,
      search: questionQuery,
    });
  }, [
    classLevel,
    subject.id,
    activeChapter?.id,
    marksFilter,
    typeFilter,
    examTypeFilter,
    questionQuery,
  ]);

  const repeatClusters = useMemo(() => {
    return analyzeChapterRepeats(allChapterQuestions);
  }, [allChapterQuestions]);

  const yearsCovered = useMemo(() => {
    return Array.from(new Set(allChapterQuestions.map((q) => q.year))).sort(
      (a, b) => b - a
    );
  }, [allChapterQuestions]);

  const sqpCount = allChapterQuestions.filter((q) => q.examType === "Official SQP").length;
  const msCount = allChapterQuestions.filter(
    (q) => q.officialAnswer?.sourceType === "official_marking_scheme"
  ).length;

  return (
    <div className="space-y-6">
      {/* Chapter Selector & Bilingual Search */}
      <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">2026–27 Syllabus Chapters</CardTitle>
            <CardDescription className="text-xs">
              Search in English or हिन्दी ({subject.chapters.length} chapters)
            </CardDescription>
            <div className="relative mt-2">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                type="search"
                value={chapterQuery}
                onChange={(e) => setChapterQuery(e.target.value)}
                placeholder="Search chapter or topic..."
                aria-label="Search chapters and topics in English or Hindi"
                className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] pl-9 pr-3 text-sm font-hindi-safe"
              />
            </div>
          </CardHeader>
          <CardContent className="max-h-[480px] space-y-1.5 overflow-y-auto px-3 pb-4">
            {matchingChapters.map((ch) => {
              const isSelected = ch.id === activeChapter?.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => {
                    onSelectChapter(ch.id);
                    setSelectedQuestion(null);
                  }}
                  className={cn(
                    "w-full rounded-[var(--radius-md)] border px-3 py-2.5 text-left transition-colors cursor-pointer",
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                      : "border-transparent hover:bg-[var(--bg-subtle)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                      Ch {ch.number} • {ch.unitName}
                    </span>
                    {ch.syllabusStatus !== "active" && (
                      <Badge
                        variant={
                          ch.syllabusStatus === "removed_from_2026_27"
                            ? "error"
                            : "warning"
                        }
                        className="text-[10px] px-2 py-0.5"
                      >
                        {ch.syllabusStatus.replace(/_/g, " ")}
                      </Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-medium text-[var(--text-primary)] font-hindi-safe">
                    {medium === "Hindi" && ch.nameHi ? ch.nameHi : ch.nameEn}
                  </p>
                  {ch.nameHi && medium === "English" && (
                    <p className="text-[11px] text-[var(--text-muted)] font-hindi-safe">
                      {ch.nameHi}
                    </p>
                  )}
                </button>
              );
            })}
          </CardContent>
        </Card>

        {/* Chapter Overview + Filters + Questions */}
        <div className="space-y-5">
          {activeChapter && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Badge variant="success">
                      2026–27 Syllabus: {activeChapter.syllabusStatus}
                    </Badge>
                    <CardTitle className="mt-2 text-lg font-hindi-safe">
                      Chapter {activeChapter.number}: {activeChapter.nameEn}
                      {activeChapter.nameHi ? ` (${activeChapter.nameHi})` : ""}
                    </CardTitle>
                    <CardDescription>{activeChapter.unitName}</CardDescription>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => onOpenPredictorForChapter(activeChapter.id)}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Predict 2027 Questions</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Indexed PYQs</p>
                    <p className="text-lg font-bold text-[var(--text-primary)]">
                      {allChapterQuestions.length}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Years Covered</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      {yearsCovered.length > 0 ? yearsCovered.join(", ") : "None indexed yet"}
                    </p>
                  </div>
                  <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Official SQP Qs</p>
                    <p className="text-lg font-bold text-[var(--text-primary)]">{sqpCount}</p>
                  </div>
                  <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                    <p className="text-[11px] text-[var(--text-muted)]">Official Marking Schemes</p>
                    <p className="text-lg font-bold text-[var(--text-primary)]">{msCount}</p>
                  </div>
                </div>

                {/* Syllabus Topics */}
                <div className="flex flex-wrap gap-1.5">
                  {activeChapter.topics.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setQuestionQuery(t.nameEn)}
                      className="rounded-[var(--radius-full)] border border-[var(--border-default)] bg-[var(--bg-main)] px-3 py-1 text-xs text-[var(--text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] cursor-pointer"
                    >
                      {medium === "Hindi" && t.nameHi ? t.nameHi : t.nameEn}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Repeated Question & Concept Analysis */}
          {repeatClusters.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <Repeat className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <CardTitle className="text-base">Repeated Concepts & Pattern Clusters</CardTitle>
                </div>
                <CardDescription className="text-xs">
                  Clustered by semantic similarity and shared concept IDs — never solely by chapter.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-2">
                {repeatClusters.slice(0, 4).map((cluster) => (
                  <div
                    key={cluster.clusterId}
                    className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="primary">
                        {cluster.similarityKind.replace(/_/g, " ")}
                      </Badge>
                      <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                        {cluster.distinctYears.join(", ")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                      {cluster.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {cluster.questions.length} matching appearances (similarity score{" "}
                      {(cluster.confidence * 100).toFixed(0)}%)
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Filters */}
          <Card>
            <CardContent className="grid gap-3 p-4 sm:grid-cols-4">
              <div className="sm:col-span-2">
                <input
                  type="search"
                  value={questionQuery}
                  onChange={(e) => setQuestionQuery(e.target.value)}
                  placeholder="Filter chapter questions by keyword or topic..."
                  aria-label="Filter chapter questions"
                  className="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm font-hindi-safe"
                />
              </div>
              <select
                value={marksFilter}
                onChange={(e) => setMarksFilter(e.target.value)}
                aria-label="Filter by marks"
                className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="all">All Marks</option>
                <option value="1">1 Mark</option>
                <option value="2">2 Marks</option>
                <option value="3">3 Marks</option>
                <option value="4">4 Marks</option>
                <option value="5">5 Marks</option>
              </select>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by question type"
                className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              >
                <option value="all">All Question Types</option>
                {QUESTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={examTypeFilter}
                onChange={(e) => setExamTypeFilter(e.target.value)}
                aria-label="Filter by exam source"
                className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm sm:col-span-2"
              >
                <option value="all">All Official Sources (Main Board & SQP)</option>
                <option value="Main Board">Main Board Papers Only</option>
                <option value="Official SQP">Official Sample Question Papers Only</option>
                <option value="Compartment">Compartment Papers Only</option>
              </select>
              <div className="flex items-center justify-end sm:col-span-2 text-xs text-[var(--text-muted)]">
                Showing {filteredQuestions.length} verified question(s)
              </div>
            </CardContent>
          </Card>

          {/* Question List + Answer Panel */}
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(340px,1fr)] xl:items-start">
            <div className="space-y-3">
              {filteredQuestions.length === 0 ? (
                <Card>
                  <CardContent className="p-6 text-center text-sm text-[var(--text-secondary)]">
                    No extracted PYQs matched these filters for{" "}
                    <strong>{activeChapter?.nameEn}</strong>. Clear filters or check the PYQ Library
                    PDFs directly.
                  </CardContent>
                </Card>
              ) : (
                filteredQuestions.map((q) => (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setSelectedQuestion(q)}
                    className={cn(
                      "w-full rounded-[var(--radius-lg)] border bg-[var(--bg-surface)] p-4 text-left transition-all cursor-pointer",
                      selectedQuestion?.id === q.id
                        ? "border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20"
                        : "border-[var(--border-default)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge variant="primary">
                          {q.year} {q.examType}
                        </Badge>
                        <Badge variant="default">{q.questionNumber}</Badge>
                        <Badge variant="default">{q.marks}M</Badge>
                        <Badge variant="default">{q.questionType}</Badge>
                      </div>
                      <ResourceSourceBadge status={q.sourceVerification} />
                    </div>
                    <p className="mt-2.5 text-sm text-[var(--text-primary)] font-hindi-safe leading-relaxed">
                      {q.questionText}
                    </p>
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                      Topic: {q.topic}
                      {q.officialAnswer ? " • Official CBSE Marking Scheme attached" : ""}
                    </p>
                  </button>
                ))
              )}
            </div>

            <div className="xl:sticky xl:top-20">
              <QuestionDetailPanel
                question={selectedQuestion}
                uid={uid}
                preferredLanguage={medium}
                isBookmarked={
                  selectedQuestion ? bookmarkedIds.has(selectedQuestion.id) : false
                }
                onToggleBookmark={onToggleBookmark}
                onPracticeSimilar={onPracticeSimilar}
                onSelectQuestion={setSelectedQuestion}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
