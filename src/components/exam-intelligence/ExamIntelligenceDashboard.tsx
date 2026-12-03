"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Bookmark,
  CheckCircle2,
  ClipboardCheck,
  Database,
  ExternalLink,
  FileSearch,
  FileText,
  Info,
  LineChart,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  EXAM_TARGET_WINDOW,
  getExamSubjectById,
  getSubjectsForExamClass,
  SYLLABUS_VERSION_2027,
} from "@/lib/exam-intelligence/curriculum-2027";
import {
  listStudentExamAttempts,
  listStudentExamBookmarks,
  removeStudentExamBookmark,
  saveStudentExamAttempt,
  saveStudentExamBookmark,
} from "@/lib/exam-intelligence/exam-storage";
import {
  getAllQuestions,
  getCoverageForSubject,
  getQuestionsForDocument,
  getResourceById,
  getResourcesForSubject,
} from "@/lib/exam-intelligence/question-store";
import { OFFICIAL_CBSE_SOURCE_REGISTRY } from "@/lib/exam-intelligence/source-registry";
import type {
  ExamBookmarkRecord,
  ExamClassLevel,
  ExamPracticeAttemptRecord,
  ExamResourceRecord,
  ExtractedPYQQuestion,
  PredictionRunReport,
} from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";
import { ClassSelector, MediumSelector, SubjectSelector } from "./AcademicSelectors";
import { ChapterExplorer } from "./ChapterExplorer";
import { PDFReader } from "./PDFReader";
import {
  PerformanceDashboard,
  PracticeTestBuilder,
  SavedQuestionsList,
} from "./PracticeAndPerformance";
import { PredictionReport } from "./PredictionDashboard";
import { PYQDocumentCard } from "./PYQDocumentCard";

type TabId =
  | "overview"
  | "library"
  | "reader"
  | "chapters"
  | "predictor"
  | "practice"
  | "saved"
  | "performance";

const TABS: Array<{ id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "overview", label: "Overview", icon: Database },
  { id: "library", label: "PYQ Library", icon: BookOpen },
  { id: "reader", label: "Interactive PDF Reader", icon: FileText },
  { id: "chapters", label: "Chapter Explorer", icon: FileSearch },
  { id: "predictor", label: "AI Question Predictor", icon: Sparkles },
  { id: "practice", label: "Practice Tests", icon: ClipboardCheck },
  { id: "saved", label: "Saved Questions", icon: Bookmark },
  { id: "performance", label: "My Performance", icon: LineChart },
];

export function ExamIntelligenceDashboard() {
  const { user, profile } = useAuth();

  const initialClass: ExamClassLevel =
    profile?.preferences.classLevel === "Class 12" ? "Class 12" : "Class 10";

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [classLevel, setClassLevel] = useState<ExamClassLevel>(initialClass);
  const classSubjects = useMemo(() => getSubjectsForExamClass(classLevel), [classLevel]);

  const [subjectId, setSubjectId] = useState<string>("c10-science");
  const activeSubject = useMemo(() => {
    const found = getExamSubjectById(subjectId);
    if (found && found.classLevel === classLevel) return found;
    return classSubjects[0];
  }, [subjectId, classLevel, classSubjects]);

  const [medium, setMedium] = useState<"English" | "Hindi">("English");
  const effectiveMedium: "English" | "Hindi" = activeSubject?.supportedMediums.includes(medium)
    ? medium
    : (activeSubject?.supportedMediums[0] ?? "English");

  const [selectedChapterId, setSelectedChapterId] = useState<string>("");
  const effectiveChapterId = useMemo(() => {
    if (!activeSubject) return "";
    if (activeSubject.chapters.some((c) => c.id === selectedChapterId)) {
      return selectedChapterId;
    }
    return activeSubject.chapters[0]?.id || "";
  }, [activeSubject, selectedChapterId]);

  const [libraryFilter, setLibraryFilter] = useState<string>("all");
  const [selectedDoc, setSelectedDoc] = useState<ExamResourceRecord | null>(null);
  const [predictionReport, setPredictionReport] = useState<PredictionRunReport | null>(null);
  const [bookmarks, setBookmarks] = useState<ExamBookmarkRecord[]>([]);
  const [attempts, setAttempts] = useState<ExamPracticeAttemptRecord[]>([]);

  // Load student-isolated bookmarks & practice attempts
  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    Promise.all([
      listStudentExamBookmarks(user.uid),
      listStudentExamAttempts(user.uid),
    ]).then(([bm, att]) => {
      if (!cancelled) {
        setBookmarks(bm);
        setAttempts(att);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const subjectResources = useMemo(() => {
    if (!activeSubject) return [];
    return getResourcesForSubject({
      classLevel,
      subjectId: activeSubject.id,
      medium: effectiveMedium,
    });
  }, [classLevel, activeSubject, effectiveMedium]);

  const activeDoc = useMemo(() => {
    if (subjectResources.length === 0) return null;
    if (
      selectedDoc &&
      subjectResources.some((r) => r.documentId === selectedDoc.documentId)
    ) {
      return selectedDoc;
    }
    return (
      subjectResources.find((r) => getQuestionsForDocument(r.documentId).length > 0) ||
      subjectResources.find((r) => r.fileFormat === "pdf") ||
      subjectResources[0] ||
      null
    );
  }, [subjectResources, selectedDoc]);

  const filteredResources = useMemo(() => {
    if (libraryFilter === "all") return subjectResources;
    return subjectResources.filter((r) => r.examinationType === libraryFilter);
  }, [subjectResources, libraryFilter]);

  const coverage = useMemo(() => {
    return activeSubject ? getCoverageForSubject(activeSubject.id) : undefined;
  }, [activeSubject]);

  const allQuestions = useMemo(() => getAllQuestions(), []);
  const questionCountByDoc = useMemo(() => {
    const map = new Map<string, number>();
    for (const q of allQuestions) {
      map.set(q.sourceDocumentId, (map.get(q.sourceDocumentId) || 0) + 1);
    }
    return map;
  }, [allQuestions]);

  const selectedDocQuestions = useMemo(() => {
    if (!activeDoc) return [];
    return getQuestionsForDocument(activeDoc.documentId);
  }, [activeDoc]);

  const bookmarkedQuestionIds = useMemo(
    () => new Set(bookmarks.map((b) => b.questionId)),
    [bookmarks]
  );

  async function handleToggleBookmark(q: ExtractedPYQQuestion) {
    if (!user?.uid) return;
    const existing = bookmarks.find((b) => b.questionId === q.id);
    if (existing) {
      const next = await removeStudentExamBookmark(user.uid, existing.id);
      setBookmarks(next);
    } else {
      const record: ExamBookmarkRecord = {
        id: `bm-${q.id}`,
        questionId: q.id,
        classLevel: q.classLevel,
        subjectId: q.subjectId,
        subjectName: q.subjectName,
        chapter: q.chapter,
        year: q.year,
        examType: q.examType,
        marks: q.marks,
        questionText: q.questionText,
        answerSummary: q.officialAnswer?.answerText,
        sourceDocumentId: q.sourceDocumentId,
        sourcePage: q.sourcePage,
        savedAt: new Date().toISOString(),
      };
      const next = await saveStudentExamBookmark(user.uid, record);
      setBookmarks(next);
    }
  }

  async function handleRemoveBookmark(id: string) {
    if (!user?.uid) return;
    const next = await removeStudentExamBookmark(user.uid, id);
    setBookmarks(next);
  }

  async function handleAttemptSaved(attempt: ExamPracticeAttemptRecord) {
    if (!user?.uid) return;
    const next = await saveStudentExamAttempt(user.uid, attempt);
    setAttempts(next);
  }

  function handleOpenInReader(resource: ExamResourceRecord) {
    setSelectedDoc(resource);
    setActiveTab("reader");
  }

  function handlePracticeSimilar(q: ExtractedPYQQuestion) {
    setSelectedChapterId(q.chapterId);
    setActiveTab("practice");
  }

  function handleStartPredictedTest() {
    setActiveTab("practice");
  }

  if (!activeSubject) return null;

  const subjectQuestionTotal = allQuestions.filter(
    (q) => q.classLevel === classLevel && q.subjectId === activeSubject.id
  ).length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6 shadow-[var(--shadow-xs)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">CBSE {SYLLABUS_VERSION_2027} Cycle</Badge>
              <Badge variant="default">Target Window: {EXAM_TARGET_WINDOW.plannedWindow}</Badge>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-primary)]">
              CBSE Exam Intelligence 2027
            </h2>
            <p className="max-w-3xl text-sm text-[var(--text-secondary)]">
              Previous-year questions, official CBSE resources, chapter-wise analysis and AI-powered
              board exam preparation.
            </p>
          </div>
          <a
            href={activeSubject.officialSyllabusUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official CBSE 2026–27 Syllabus</span>
          </a>
        </div>

        {/* Dynamic Class / Subject / Medium Selectors */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <ClassSelector
            value={classLevel}
            onChange={(nextClass) => {
              setClassLevel(nextClass);
              const firstSubj = getSubjectsForExamClass(nextClass)[0];
              if (firstSubj) {
                setSubjectId(firstSubj.id);
                setSelectedChapterId(firstSubj.chapters[0]?.id || "");
              }
              setPredictionReport(null);
            }}
          />
          <SubjectSelector
            subjects={classSubjects}
            value={activeSubject.id}
            onChange={(nextSubj) => {
              setSubjectId(nextSubj);
              const subjObj = getExamSubjectById(nextSubj);
              setSelectedChapterId(subjObj?.chapters[0]?.id || "");
              setPredictionReport(null);
            }}
          />
          <MediumSelector
            supportedMediums={activeSubject.supportedMediums}
            value={effectiveMedium}
            onChange={setMedium}
          />
        </div>
      </div>

      {/* Horizontal Scrollable 8-Tab Navigation */}
      <nav
        aria-label="Exam Intelligence sections"
        className="flex gap-1.5 overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-1.5"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-[var(--radius-md)] px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer",
                isActive
                  ? "bg-[var(--color-primary)] text-white shadow-[var(--shadow-xs)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              <span>{tab.label}</span>
              {tab.id === "saved" && bookmarks.length > 0 && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                  {bookmarks.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Active Tab Content */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-[var(--text-muted)]">Official CBSE Resources</p>
                <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
                  {coverage?.totalDocuments ?? subjectResources.length}
                </p>
                <p className="mt-1 text-[11px] text-[var(--color-success)]">
                  {coverage?.verifiedOfficialCount ?? subjectResources.length} verified CBSE links
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-[var(--text-muted)]">Extracted PYQ Questions</p>
                <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">
                  {subjectQuestionTotal}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  With PDF coordinates & chapter tags
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-[var(--text-muted)]">Main Board Years</p>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {coverage?.mainBoardYears.length
                    ? coverage.mainBoardYears.join(", ")
                    : "SQP Only"}
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  SQPs: {coverage?.sqpYears.join(", ") || "None"}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="text-xs text-[var(--text-muted)]">2026–27 Exam Pattern</p>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">
                  {activeSubject.examPatternSummary.theoryMarks} Theory +{" "}
                  {activeSubject.examPatternSummary.internalOrPracticalMarks} Internal
                </p>
                <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                  {activeSubject.examPatternSummary.durationMinutes} mins • Code{" "}
                  {activeSubject.code}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Syllabus & Source Coverage Transparency
                </CardTitle>
                <CardDescription>
                  Honest accounting of official CBSE archives — missing years are never fabricated.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                <p className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <strong className="text-[var(--text-primary)]">Exam Structure:</strong>{" "}
                  {activeSubject.examPatternSummary.sectionsSummary}
                </p>
                <p className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <strong className="text-[var(--text-primary)]">Target Window:</strong>{" "}
                  {EXAM_TARGET_WINDOW.plannedWindow} — {EXAM_TARGET_WINDOW.dateSheetStatus}
                </p>
                {coverage && (
                  <p className="flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>{coverage.missingYearsNote}</span>
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button size="sm" onClick={() => setActiveTab("library")}>
                    Browse PYQ Library
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setActiveTab("chapters")}
                  >
                    Explore Chapters
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setActiveTab("predictor")}
                  >
                    Run 2027 Predictor
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Official CBSE Source Registry</CardTitle>
                <CardDescription>
                  SSRF-guarded allowlist restricted strictly to cbse.gov.in and cbseacademic.nic.in
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {OFFICIAL_CBSE_SOURCE_REGISTRY.map((src) => (
                  <a
                    key={src.id}
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] px-3 py-2 text-xs hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--color-success)]" />
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {src.label}
                      </span>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {activeTab === "library" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                {classLevel} {activeSubject.name} — Official Resources ({filteredResources.length})
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Click &ldquo;Open Interactive PDF&rdquo; to read the official paper with clickable
                question highlights.
              </p>
            </div>
            <select
              value={libraryFilter}
              onChange={(e) => setLibraryFilter(e.target.value)}
              aria-label="Filter resources by category"
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              <option value="all">All Categories ({subjectResources.length})</option>
              <option value="main_board_paper">Main Board Question Papers</option>
              <option value="compartment_paper">Compartment Papers</option>
              <option value="second_board_paper">Second Board Papers</option>
              <option value="official_sample_paper">Official Sample Papers (SQP)</option>
              <option value="official_marking_scheme">Official Marking Schemes</option>
              <option value="official_question_bank">Official Question Banks</option>
              <option value="official_curriculum">Official 2026–27 Curriculum</option>
            </select>
          </div>

          {filteredResources.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-sm text-[var(--text-secondary)]">
                No official CBSE resources matched this filter for {activeSubject.name} (
                {effectiveMedium}). Try switching to &ldquo;All Categories&rdquo; or
                &ldquo;English&rdquo; medium.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredResources.map((res) => (
                <PYQDocumentCard
                  key={res.documentId}
                  resource={res}
                  extractedCount={questionCountByDoc.get(res.documentId) || 0}
                  onOpenReader={handleOpenInReader}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "reader" && (
        <PDFReader
          resource={activeDoc}
          questions={selectedDocQuestions}
          selectedChapterId={effectiveChapterId}
          uid={user?.uid}
          preferredLanguage={effectiveMedium}
          bookmarkedIds={bookmarkedQuestionIds}
          onToggleBookmark={handleToggleBookmark}
          onPracticeSimilar={handlePracticeSimilar}
        />
      )}

      {activeTab === "chapters" && (
        <ChapterExplorer
          classLevel={classLevel}
          subject={activeSubject}
          medium={effectiveMedium}
          selectedChapterId={effectiveChapterId}
          onSelectChapter={setSelectedChapterId}
          uid={user?.uid}
          bookmarkedIds={bookmarkedQuestionIds}
          onToggleBookmark={handleToggleBookmark}
          onPracticeSimilar={handlePracticeSimilar}
          onOpenPredictorForChapter={(chId) => {
            setSelectedChapterId(chId);
            setActiveTab("predictor");
          }}
        />
      )}

      {activeTab === "predictor" && (
        <PredictionReport
          classLevel={classLevel}
          subject={activeSubject}
          medium={effectiveMedium}
          selectedChapterId={effectiveChapterId}
          onSelectChapter={setSelectedChapterId}
          uid={user?.uid}
          report={predictionReport}
          onReportGenerated={setPredictionReport}
          onStartPredictedTest={handleStartPredictedTest}
        />
      )}

      {activeTab === "practice" && (
        <PracticeTestBuilder
          classLevel={classLevel}
          subject={activeSubject}
          selectedChapterId={effectiveChapterId}
          predictedQuestions={predictionReport?.predictedQuestions ?? []}
          uid={user?.uid}
          onAttemptSaved={handleAttemptSaved}
        />
      )}

      {activeTab === "saved" && (
        <SavedQuestionsList
          bookmarks={bookmarks}
          onRemove={handleRemoveBookmark}
          onOpenQuestion={(bm) => {
            if (bm.sourceDocumentId) {
              const found = getResourceById(bm.sourceDocumentId);
              if (found) {
                setSelectedDoc(found);
                setActiveTab("reader");
              }
            }
          }}
        />
      )}

      {activeTab === "performance" && <PerformanceDashboard attempts={attempts} />}
    </div>
  );
}
