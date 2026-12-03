"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  ChevronRight,
  Menu,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getSubjectsForExamClass,
  SYLLABUS_VERSION_2027,
} from "@/lib/exam-intelligence/curriculum-2027";
import {
  listStudentExamBookmarks,
  removeStudentExamBookmark,
  saveStudentExamBookmark,
} from "@/lib/exam-intelligence/exam-storage";
import type {
  ExamBookmarkRecord,
  ExamClassLevel,
  ExtractedPYQQuestion,
} from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";
import {
  getNcertChapterContent,
} from "@/services/exam-intelligence/ingestion/ncert-chapter-corpus";
import { getNcertChaptersForSelection as getRegistryChapters } from "@/services/exam-intelligence/ingestion/ncert-document-registry";
import {
  listStudentNcertBookmarks,
  listStudentReadingProgress,
  removeStudentNcertBookmark,
  saveStudentNcertBookmark,
  saveStudentReadingProgress,
} from "@/services/exam-intelligence/student-ncert-storage";
import type {
  AcademicSessionId,
  NcertMedium,
  NcertParagraph,
  ParagraphIntelligencePayload,
  StudentNcertBookmark,
  StudentReadingProgress,
} from "@/services/exam-intelligence/types";
import { NcertChapterReader } from "./NcertChapterReader";
import { ParagraphIntelligencePanel } from "./ParagraphIntelligencePanel";

export function NcertIntelligenceWorkspace() {
  const { user, profile } = useAuth();

  const initialClass: ExamClassLevel =
    profile?.preferences.classLevel === "Class 12" ? "Class 12" : "Class 10";

  const [classLevel, setClassLevel] = useState<ExamClassLevel>(initialClass);
  const [session] = useState<AcademicSessionId>(SYLLABUS_VERSION_2027);
  const [medium, setMedium] = useState<NcertMedium>("English");

  const subjects = useMemo(() => getSubjectsForExamClass(classLevel), [classLevel]);
  const [subjectId, setSubjectId] = useState<string>(
    initialClass === "Class 12" ? "c12-physics" : "c10-math-standard"
  );

  const activeSubject = useMemo(() => {
    return subjects.find((s) => s.id === subjectId) || subjects[0];
  }, [subjects, subjectId]);

  const chapterSelection = useMemo(() => {
    if (!activeSubject) return { chapters: [], hindiNotice: undefined };
    return getRegistryChapters({
      classLevel,
      subjectId: activeSubject.id,
      medium,
      session,
    });
  }, [classLevel, activeSubject, medium, session]);

  const [chapterSearch, setChapterSearch] = useState("");
  const filteredChapters = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    if (!q) return chapterSelection.chapters;
    return chapterSelection.chapters.filter((c) => {
      const hay = `${c.chapter.number} ${c.chapter.nameEn} ${c.chapter.nameHi || ""}`.toLowerCase();
      return hay.includes(q);
    });
  }, [chapterSelection.chapters, chapterSearch]);

  const [selectedChapterId, setSelectedChapterId] = useState<string>("");
  const activeChapterId = useMemo(() => {
    if (
      selectedChapterId &&
      chapterSelection.chapters.some((c) => c.chapter.id === selectedChapterId)
    ) {
      return selectedChapterId;
    }
    return chapterSelection.chapters[0]?.chapter.id || "";
  }, [selectedChapterId, chapterSelection.chapters]);

  const chapterContent = useMemo(() => {
    if (!activeSubject || !activeChapterId) return null;
    return getNcertChapterContent({
      classLevel,
      subjectId: activeSubject.id,
      chapterId: activeChapterId,
      medium,
      session,
    });
  }, [classLevel, activeSubject, activeChapterId, medium, session]);

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedParagraph, setSelectedParagraph] = useState<NcertParagraph | null>(null);
  const [intelPayload, setIntelPayload] = useState<ParagraphIntelligencePayload | null>(null);
  const [intelLoading, setIntelLoading] = useState(false);
  const [intelError, setIntelError] = useState<string | null>(null);

  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [mobilePanelOpen, setMobilePanelOpen] = useState(false);

  const [paraBookmarks, setParaBookmarks] = useState<StudentNcertBookmark[]>([]);
  const [qBookmarks, setQBookmarks] = useState<ExamBookmarkRecord[]>([]);
  const [readingProgressMap, setReadingProgressMap] = useState<
    Record<string, StudentReadingProgress>
  >({});

  // Load student-isolated bookmarks & reading progress
  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    Promise.all([
      listStudentNcertBookmarks(user.uid),
      listStudentExamBookmarks(user.uid),
      listStudentReadingProgress(user.uid),
    ]).then(([pb, qb, rp]) => {
      if (cancelled) return;
      setParaBookmarks(pb);
      setQBookmarks(qb);
      const map: Record<string, StudentReadingProgress> = {};
      for (const item of rp) map[item.chapterId] = item;
      setReadingProgressMap(map);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  function resetReaderSelection() {
    setCurrentPage(1);
    setSelectedParagraph(null);
    setIntelPayload(null);
    setIntelError(null);
  }

  const topicKeywords = useMemo(() => {
    const ch = activeSubject?.chapters.find((c) => c.id === activeChapterId);
    if (!ch) return [];
    return ch.topics.map((t) => ({ conceptId: t.id, keywords: t.keywords }));
  }, [activeSubject, activeChapterId]);

  async function handleSelectParagraph(paragraph: NcertParagraph) {
    if (!activeSubject || !activeChapterId) return;
    setSelectedParagraph(paragraph);
    setMobilePanelOpen(true);
    setIntelLoading(true);
    setIntelError(null);

    try {
      const res = await fetch(
        `/api/ncert/paragraph/${encodeURIComponent(paragraph.paragraphId)}/intelligence`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            classLevel,
            subjectId: activeSubject.id,
            chapterId: activeChapterId,
            useAi: true,
            paragraph: {
              paragraphId: paragraph.paragraphId,
              chapterId: paragraph.chapterId,
              sectionId: paragraph.sectionId,
              sectionNumber: paragraph.sectionNumber,
              sectionTitle: paragraph.sectionTitle,
              pageNumber: paragraph.pageNumber,
              orderIndex: paragraph.orderIndex,
              contentKind: paragraph.contentKind,
              textContent: paragraph.textContent,
              language: paragraph.language,
              boundingRect: paragraph.boundingRect,
              textOffsets: paragraph.textOffsets,
              associatedConcepts: paragraph.associatedConcepts,
              formulaDisplay: paragraph.formulaDisplay,
            },
          }),
        }
      );

      const json = await res.json();
      if (!res.ok) {
        setIntelError(json.error || "Could not load paragraph intelligence.");
      } else {
        setIntelPayload(json as ParagraphIntelligencePayload);
      }
    } catch {
      setIntelError("Network error while analyzing paragraph.");
    } finally {
      setIntelLoading(false);
    }

    // Record reading progress
    if (user?.uid && chapterContent) {
      const existing = readingProgressMap[activeChapterId];
      const explored = Array.from(
        new Set([...(existing?.exploredParagraphIds || []), paragraph.paragraphId])
      );
      const totalPara = Math.max(1, chapterContent.paragraphs.length);
      const completionPct = Math.min(100, Math.round((explored.length / totalPara) * 100));
      const updated: StudentReadingProgress = {
        chapterId: activeChapterId,
        subjectId: activeSubject.id,
        classLevel,
        lastPage: paragraph.pageNumber,
        totalPages: chapterContent.document.pageCount,
        completionPct,
        exploredParagraphIds: explored,
        updatedAt: new Date().toISOString(),
      };
      setReadingProgressMap((prev) => ({ ...prev, [activeChapterId]: updated }));
      saveStudentReadingProgress(user.uid, updated);
    }
  }

  const bookmarkedParagraphIds = useMemo(
    () => new Set(paraBookmarks.map((b) => b.paragraphId)),
    [paraBookmarks]
  );

  const bookmarkedQuestionIds = useMemo(
    () => new Set(qBookmarks.map((b) => b.questionId)),
    [qBookmarks]
  );

  async function handleToggleBookmarkParagraph(para: NcertParagraph) {
    if (!user?.uid || !chapterContent) return;
    if (bookmarkedParagraphIds.has(para.paragraphId)) {
      const next = await removeStudentNcertBookmark(user.uid, para.paragraphId);
      setParaBookmarks(next);
    } else {
      const next = await saveStudentNcertBookmark(user.uid, {
        id: `nb-${para.paragraphId}`,
        paragraphId: para.paragraphId,
        chapterId: chapterContent.document.chapterId,
        chapterName: chapterContent.document.chapterName,
        subjectId: chapterContent.document.subjectId,
        classLevel,
        sectionTitle: `${para.sectionNumber} ${para.sectionTitle}`,
        excerpt: para.textContent.slice(0, 220),
        pageNumber: para.pageNumber,
        language: para.language,
        savedAt: new Date().toISOString(),
      });
      setParaBookmarks(next);
    }
  }

  async function handleToggleSaveQuestion(q: ExtractedPYQQuestion) {
    if (!user?.uid) return;
    if (bookmarkedQuestionIds.has(q.id)) {
      const next = await removeStudentExamBookmark(user.uid, q.id);
      setQBookmarks(next);
    } else {
      const next = await saveStudentExamBookmark(user.uid, {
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
        sourceDocumentId: q.sourceDocumentId,
        sourcePage: q.sourcePage,
        savedAt: new Date().toISOString(),
      });
      setQBookmarks(next);
    }
  }

  const activeProgress = readingProgressMap[activeChapterId];

  return (
    <div className="space-y-4">
      {/* Top Banner + Predictor CTA */}
      <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 sm:p-5 shadow-[var(--shadow-xs)]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                <BookOpen className="h-3 w-3" /> NCERT Chapter Intelligence
              </Badge>
              <Badge variant="default">Session {session}</Badge>
            </div>
            <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[var(--text-primary)]">
              Interactive NCERT Reader & PYQ Intelligence
            </h1>
            <p className="mt-0.5 text-xs sm:text-sm text-[var(--text-secondary)]">
              Explore NCERT chapters, discover previous-year questions and analyse CBSE examination patterns using AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileTocOpen(true)}
            >
              <Menu className="h-4 w-4" />
              <span>Chapters & TOC</span>
            </Button>

            <Link
              href={`/ncert-intelligence/predictor?class=${encodeURIComponent(classLevel)}&subject=${encodeURIComponent(activeSubject?.id || "")}&chapter=${encodeURIComponent(activeChapterId)}&medium=${encodeURIComponent(medium)}`}
              className={buttonVariants({ variant: "primary", size: "sm" })}
            >
              <Sparkles className="h-4 w-4" />
              <span>Board Exam Predictor</span>
            </Link>
          </div>
        </div>

        {/* Selection Bar */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Class
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1">
              {(["Class 10", "Class 12"] as ExamClassLevel[]).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    setClassLevel(cls);
                    const nextSubjs = getSubjectsForExamClass(cls);
                    setSubjectId(nextSubjs[0]?.id || "");
                    setSelectedChapterId("");
                    resetReaderSelection();
                  }}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-sm)] py-1.5 text-xs font-semibold transition-colors",
                    classLevel === cls
                      ? "bg-[var(--color-primary)] text-white shadow-2xs"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="ncert-subject-select"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]"
            >
              Subject ({activeSubject?.stream || "Core"})
            </label>
            <select
              id="ncert-subject-select"
              value={activeSubject?.id || ""}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setSelectedChapterId("");
                resetReaderSelection();
              }}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--color-primary)] focus:outline-none"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Medium
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-1">
              {(["English", "Hindi"] as NcertMedium[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                setMedium(m);
                resetReaderSelection();
              }}
                  className={cn(
                    "cursor-pointer rounded-[var(--radius-sm)] py-1.5 text-xs font-semibold transition-colors",
                    medium === m
                      ? "bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-2xs"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {m === "Hindi" ? "हिन्दी" : "English"}
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="ncert-chapter-select"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]"
            >
              Chapter ({chapterSelection.chapters.length} in {session})
            </label>
            <select
              id="ncert-chapter-select"
              value={activeChapterId}
              onChange={(e) => {
                setSelectedChapterId(e.target.value);
                resetReaderSelection();
              }}
              className="h-9 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--color-primary)] focus:outline-none font-hindi-safe"
            >
              {chapterSelection.chapters.map(({ chapter, pyqCount }) => (
                <option key={chapter.id} value={chapter.id}>
                  Ch {chapter.number}:{" "}
                  {medium === "Hindi" && chapter.nameHi ? chapter.nameHi : chapter.nameEn} (
                  {pyqCount} PYQs)
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Main 3-Pane Reader Workspace */}
      <div className="grid gap-4 lg:grid-cols-12 items-start">
        {/* LEFT SIDEBAR: Chapters & Sections TOC */}
        <aside className="hidden lg:block lg:col-span-3 rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-xs)] space-y-4">
          <div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={chapterSearch}
                onChange={(e) => setChapterSearch(e.target.value)}
                placeholder="Filter chapters..."
                className="h-8 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] pl-8 pr-2 text-xs text-[var(--text-primary)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>
          </div>

          {activeProgress && (
            <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)]/70 p-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--text-primary)]">
                <span>Chapter Reading Progress</span>
                <span className="text-[var(--color-primary)]">{activeProgress.completionPct}%</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-default)]">
                <div
                  className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                  style={{ width: `${activeProgress.completionPct}%` }}
                />
              </div>
            </div>
          )}

          {/* Sections in current chapter */}
          {chapterContent && chapterContent.sections.length > 0 && (
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                In This Chapter
              </p>
              <div className="space-y-1">
                {chapterContent.sections.map((sec) => (
                  <button
                    key={sec.sectionId}
                    type="button"
                    onClick={() => setCurrentPage(sec.pageNumber)}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] px-2 py-1.5 text-left text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                  >
                    <span className="truncate font-hindi-safe">
                      {sec.sectionNumber} {sec.title}
                    </span>
                    <span className="ml-2 shrink-0 text-[10px] text-[var(--text-muted)]">
                      p.{sec.pageNumber}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Chapter List */}
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Chapters ({filteredChapters.length})
            </p>
            <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
              {filteredChapters.map(({ chapter, pyqCount }) => {
                const active = chapter.id === activeChapterId;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => {
                      setSelectedChapterId(chapter.id);
                      resetReaderSelection();
                    }}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs transition-colors",
                      active
                        ? "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <span className="truncate font-hindi-safe">
                      {chapter.number}.{" "}
                      {medium === "Hindi" && chapter.nameHi ? chapter.nameHi : chapter.nameEn}
                    </span>
                    <span className="ml-1.5 shrink-0 rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--text-muted)] border border-[var(--border-default)]">
                      {pyqCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {paraBookmarks.length > 0 && (
            <div>
              <p className="mb-1.5 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Bookmark className="h-3 w-3" /> Bookmarked Paragraphs ({paraBookmarks.length})
              </p>
              <div className="max-h-36 space-y-1 overflow-y-auto">
                {paraBookmarks.slice(0, 5).map((bm) => (
                  <button
                    key={bm.id}
                    type="button"
                    onClick={() => {
                      setSubjectId(bm.subjectId);
                      setSelectedChapterId(bm.chapterId);
                      setCurrentPage(bm.pageNumber);
                    }}
                    className="flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2 py-1.5 text-left text-[11px] hover:border-[var(--color-primary)]"
                  >
                    <span className="truncate font-medium text-[var(--text-primary)]">
                      {bm.sectionTitle}
                    </span>
                    <ChevronRight className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>

        {/* CENTRE: Interactive NCERT Textbook Reader */}
        <section className="lg:col-span-5">
          {chapterContent ? (
            <NcertChapterReader
              content={chapterContent}
              medium={medium}
              onChangeMedium={(m) => {
                setMedium(m);
                resetReaderSelection();
              }}
              currentPage={currentPage}
              onChangePage={setCurrentPage}
              selectedParagraphId={selectedParagraph?.paragraphId}
              onSelectParagraph={handleSelectParagraph}
              bookmarkedParagraphIds={bookmarkedParagraphIds}
              onToggleBookmarkParagraph={handleToggleBookmarkParagraph}
              topicKeywords={topicKeywords}
            />
          ) : (
            <div className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
              Select a class, subject, and chapter to open the NCERT reader.
            </div>
          )}
        </section>

        {/* RIGHT PANEL (Desktop): Paragraph Intelligence */}
        <aside className="hidden lg:block lg:col-span-4">
          <ParagraphIntelligencePanel
            key={intelPayload?.paragraph.paragraphId || "empty"}
            payload={intelPayload}
            loading={intelLoading}
            error={intelError}
            uid={user?.uid}
            getAuthToken={user ? () => user.getIdToken() : undefined}
            bookmarkedQuestionIds={bookmarkedQuestionIds}
            onToggleSaveQuestion={handleToggleSaveQuestion}
          />
        </aside>
      </div>

      {/* Tablet / Mobile Chapter Drawer */}
      {mobileTocOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileTocOpen(false)}
          />
          <div className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-[var(--bg-surface)] p-4 shadow-xl overflow-y-auto">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold text-[var(--text-primary)]">
                Chapters & Sections
              </span>
              <button
                type="button"
                onClick={() => setMobileTocOpen(false)}
                className="cursor-pointer rounded p-1 text-[var(--text-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1">
              {filteredChapters.map(({ chapter, pyqCount }) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => {
                    setSelectedChapterId(chapter.id);
                    setMobileTocOpen(false);
                  }}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-2.5 py-2 text-left text-xs",
                    chapter.id === activeChapterId
                      ? "bg-[var(--color-primary-soft)] font-semibold text-[var(--color-primary)]"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  <span className="truncate font-hindi-safe">
                    {chapter.number}.{" "}
                    {medium === "Hindi" && chapter.nameHi ? chapter.nameHi : chapter.nameEn}
                  </span>
                  <span className="ml-2 text-[10px]">{pyqCount}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tablet / Mobile Paragraph Intelligence Slide-Over */}
      {mobilePanelOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobilePanelOpen(false)}
          />
          <div className="relative z-10 h-full w-full max-w-md bg-[var(--bg-surface)] shadow-2xl">
            <ParagraphIntelligencePanel
              key={`mob-${intelPayload?.paragraph.paragraphId || "empty"}`}
              payload={intelPayload}
              loading={intelLoading}
              error={intelError}
              uid={user?.uid}
              getAuthToken={user ? () => user.getIdToken() : undefined}
              bookmarkedQuestionIds={bookmarkedQuestionIds}
              onToggleSaveQuestion={handleToggleSaveQuestion}
              onCloseMobile={() => setMobilePanelOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
