"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Maximize2,
  Minimize2,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type {
  HighlightCategory,
  NcertChapterContent,
  NcertMedium,
  NcertParagraph,
} from "@/services/exam-intelligence/types";
import {
  COLOR_GROUP_BADGE_CLASSES,
  HIGHLIGHT_CATEGORY_META,
  HighlightLegendBar,
  PARAGRAPH_HIGHLIGHT_CLASSES,
} from "./HighlightLegendBar";
import { NcertLocalPdfReader } from "./NcertLocalPdfReader";

interface NcertChapterReaderProps {
  content: NcertChapterContent;
  medium: NcertMedium;
  onChangeMedium: (m: NcertMedium) => void;
  currentPage: number;
  onChangePage: (page: number) => void;
  selectedParagraphId?: string;
  onSelectParagraph: (paragraph: NcertParagraph) => void;
  bookmarkedParagraphIds: Set<string>;
  onToggleBookmarkParagraph: (paragraph: NcertParagraph) => void;
  topicKeywords: Array<{ conceptId: string; keywords: string[] }>;
}

export function NcertChapterReader({
  content,
  medium,
  onChangeMedium,
  currentPage,
  onChangePage,
  selectedParagraphId,
  onSelectParagraph,
  bookmarkedParagraphIds,
  onToggleBookmarkParagraph,
  topicKeywords,
}: NcertChapterReaderProps) {
  const readerScrollRef = useRef<HTMLDivElement | null>(null);
  const [readerMode, setReaderMode] = useState<"interactive" | "local_pdf">("interactive");
  const [zoomPct, setZoomPct] = useState(100);
  const [fitMode, setFitMode] = useState<"width" | "page">("width");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showHighlights, setShowHighlights] = useState(true);
  const [showAllPages, setShowAllPages] = useState(true);
  const [enabledCategories, setEnabledCategories] = useState<Set<HighlightCategory>>(
    () =>
      new Set<HighlightCategory>([
        "frequently_asked",
        "historical_pyq",
        "important_definition",
        "important_formula",
        "important_date_event",
        "important_diagram",
        "scientific_reaction",
        "numerical_concept",
        "competency_based",
        "syllabus_critical",
      ])
  );

  const presentCategories = useMemo(() => {
    const set = new Set<HighlightCategory>();
    for (const p of content.paragraphs) {
      if (p.highlight) set.add(p.highlight.highlightCategory);
    }
    return Array.from(set);
  }, [content.paragraphs]);

  const totalPages = Math.max(1, content.document.pageCount);

  const visibleParagraphs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return content.paragraphs.filter((p) => {
      if (!showAllPages && p.pageNumber !== currentPage) return false;
      if (q) {
        const hay = `${p.sectionTitle} ${p.textContent} ${p.formulaDisplay || ""}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [content.paragraphs, showAllPages, currentPage, searchQuery]);

  function handleToggleCategory(cat: HighlightCategory) {
    setEnabledCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }

  function handleParagraphClick(para: NcertParagraph) {
    // Preserve exact scroll position of the textbook container
    const prevScroll = readerScrollRef.current?.scrollTop ?? 0;
    onChangePage(para.pageNumber);
    onSelectParagraph(para);
    requestAnimationFrame(() => {
      if (readerScrollRef.current) {
        readerScrollRef.current.scrollTop = prevScroll;
      }
    });
  }

  function highlightMatchText(text: string): React.ReactNode {
    const q = searchQuery.trim();
    if (!q || q.length < 2) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark className="rounded bg-yellow-300/80 px-0.5 text-slate-900">
          {text.slice(idx, idx + q.length)}
        </mark>
        {text.slice(idx + q.length)}
      </>
    );
  }

  const fontScaleStyle = {
    fontSize: `${Math.round(15 * (zoomPct / 100))}px`,
    lineHeight: medium === "Hindi" ? "1.8" : "1.7",
  };

  return (
    <div
      className={cn(
        "flex flex-col rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-[var(--shadow-xs)]",
        isFullscreen && "fixed inset-3 z-50 shadow-2xl"
      )}
    >
      {/* Reader Header & Official Copyright Notice */}
      <div className="border-b border-[var(--border-default)] px-4 py-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">
                Ch. {content.document.chapterNumber}
              </Badge>
              <Badge variant="default">
                {content.document.academicSession} • {medium}
              </Badge>
              <Badge
                variant={
                  content.document.verificationStatus === "verified"
                    ? "success"
                    : content.document.verificationStatus === "unavailable"
                      ? "warning"
                      : "default"
                }
              >
                {content.document.verificationStatus === "verified"
                  ? "Verified Concept Index"
                  : content.document.verificationStatus === "unavailable"
                    ? "Edition Unavailable"
                    : "Syllabus Indexed"}
              </Badge>
            </div>
            <h2 className="mt-1 truncate text-base font-bold text-[var(--text-primary)] font-hindi-safe">
              {medium === "Hindi" && content.document.chapterNameHi
                ? content.document.chapterNameHi
                : content.document.chapterName}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={content.document.officialSourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Official NCERT (ncert.nic.in)</span>
            </a>

            <div className="inline-flex rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setReaderMode("interactive")}
                className={cn(
                  "cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors",
                  readerMode === "interactive"
                    ? "bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                )}
              >
                <BookOpen className="mr-1 inline h-3.5 w-3.5" />
                Interactive Reader
              </button>
              <button
                type="button"
                onClick={() => setReaderMode("local_pdf")}
                className={cn(
                  "cursor-pointer rounded-[var(--radius-sm)] px-2.5 py-1 font-medium transition-colors",
                  readerMode === "local_pdf"
                    ? "bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-xs"
                    : "text-[var(--text-secondary)]"
                )}
              >
                <FileText className="mr-1 inline h-3.5 w-3.5" />
                Your NCERT PDF
              </button>
            </div>
          </div>
        </div>

        {/* Reader Toolbar Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowAllPages(false);
                onChangePage(Math.max(1, currentPage - 1));
              }}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span className="px-1.5 font-medium text-[var(--text-primary)]">
              Page {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setShowAllPages(false);
                onChangePage(Math.min(totalPages, currentPage + 1));
              }}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>

            <button
              type="button"
              onClick={() => setShowAllPages((v) => !v)}
              className={cn(
                "cursor-pointer rounded-[var(--radius-sm)] border px-2 py-1 font-medium",
                showAllPages
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                  : "border-[var(--border-default)] text-[var(--text-secondary)]"
              )}
            >
              {showAllPages ? "All Pages" : "Single Page"}
            </button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoomPct((z) => Math.max(80, z - 10))}
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </Button>
            <span className="w-10 text-center font-mono text-[var(--text-secondary)]">
              {zoomPct}%
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setZoomPct((z) => Math.min(140, z + 10))}
              aria-label="Zoom in"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </Button>

            <button
              type="button"
              onClick={() => setFitMode((m) => (m === "width" ? "page" : "width"))}
              className="cursor-pointer rounded-[var(--radius-sm)] border border-[var(--border-default)] px-2 py-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {fitMode === "width" ? "Fit Width" : "Fit Page"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chapter..."
                aria-label="Search within chapter"
                className="h-7 w-40 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] pl-7 pr-2 text-xs text-[var(--text-primary)] focus:border-[var(--color-primary)] focus:outline-none"
              />
            </div>

            <div className="inline-flex rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-0.5">
              {(["English", "Hindi"] as NcertMedium[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChangeMedium(m)}
                  className={cn(
                    "cursor-pointer rounded-[4px] px-2 py-0.5 text-[11px] font-medium",
                    medium === m
                      ? "bg-[var(--bg-surface)] text-[var(--color-primary)] shadow-xs"
                      : "text-[var(--text-secondary)]"
                  )}
                >
                  {m === "Hindi" ? "हिन्दी" : "EN"}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFullscreen((f) => !f)}
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen reading"}
            >
              {isFullscreen ? (
                <Minimize2 className="h-3.5 w-3.5" />
              ) : (
                <Maximize2 className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </div>

        <HighlightLegendBar
          showHighlights={showHighlights}
          onToggleShowHighlights={() => setShowHighlights((v) => !v)}
          enabledCategories={enabledCategories}
          onToggleCategory={handleToggleCategory}
          presentCategories={presentCategories}
        />
      </div>

      {/* Main Reader Body */}
      <div
        ref={readerScrollRef}
        className={cn(
          "flex-1 overflow-y-auto p-4 sm:p-6",
          isFullscreen ? "max-h-[calc(100vh-195px)]" : "max-h-[760px]"
        )}
      >
        {content.syllabusAlert2027 && (
          <div className="mb-4 flex items-start gap-2.5 rounded-[var(--radius-md)] border border-amber-300/70 bg-amber-50/70 px-3.5 py-2.5 text-xs text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <span className="font-semibold">CBSE 2026–27 Syllabus Revision Note: </span>
              {content.syllabusAlert2027}
            </div>
          </div>
        )}

        {!content.hindiEditionAvailable && medium === "Hindi" ? (
          <div className="rounded-[var(--radius-lg)] border border-amber-300 bg-amber-50/80 p-6 text-center dark:border-amber-800 dark:bg-amber-950/30">
            <AlertTriangle className="mx-auto mb-2 h-7 w-7 text-amber-600" />
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              Official Hindi NCERT Edition Unavailable for This Subject
            </h3>
            <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[var(--text-secondary)]">
              {content.hindiAvailabilityMessage ||
                "An official Hindi medium edition is not published by NCERT for this subject. VIDYAAI does not fabricate unofficial translations as official NCERT text."}
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <Button variant="primary" size="sm" onClick={() => onChangeMedium("English")}>
                Switch to English Edition
              </Button>
            </div>
          </div>
        ) : readerMode === "local_pdf" ? (
          <NcertLocalPdfReader
            chapterId={content.document.chapterId}
            chapterName={content.document.chapterName}
            topicKeywords={topicKeywords}
            selectedParagraphId={selectedParagraphId}
            onSelectParagraph={onSelectParagraph}
          />
        ) : (
          <div
            className={cn(
              "mx-auto space-y-4 transition-all",
              fitMode === "page" ? "max-w-xl" : "max-w-3xl"
            )}
          >
            {!content.hasRichTextualContent && (
              <div className="rounded-[var(--radius-md)] border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs text-sky-900 dark:border-sky-800/60 dark:bg-sky-950/30 dark:text-sky-200">
                <Sparkles className="mr-1.5 inline h-3.5 w-3.5" />
                Showing structured 2026–27 syllabus concept blocks for this chapter. For full textbook prose, click{" "}
                <strong>Official NCERT (ncert.nic.in)</strong> or switch to{" "}
                <strong>Your NCERT PDF</strong> to load your downloaded chapter PDF.
              </div>
            )}

            {visibleParagraphs.length === 0 ? (
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-8 text-center text-sm text-[var(--text-secondary)]">
                No paragraphs match your current filter on this page.
              </div>
            ) : (
              visibleParagraphs.map((para) => {
                const isSelected = para.paragraphId === selectedParagraphId;
                const hl = para.highlight;
                const hlVisible =
                  showHighlights &&
                  hl &&
                  enabledCategories.has(hl.highlightCategory);
                const isBookmarked = bookmarkedParagraphIds.has(para.paragraphId);

                const colorClass = isSelected
                  ? PARAGRAPH_HIGHLIGHT_CLASSES.indigo
                  : hlVisible
                    ? PARAGRAPH_HIGHLIGHT_CLASSES[hl.colorGroup]
                    : "border border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]";

                return (
                  <article
                    key={para.paragraphId}
                    id={`para-${para.paragraphId}`}
                    onClick={() => handleParagraphClick(para)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleParagraphClick(para);
                      }
                    }}
                    className={cn(
                      "group relative cursor-pointer rounded-[var(--radius-lg)] p-4 transition-all select-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
                      colorClass,
                      isSelected && "ring-2 ring-[var(--color-primary)] shadow-sm"
                    )}
                  >
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold uppercase tracking-wide text-[var(--color-primary)]">
                          {para.sectionNumber} • {para.sectionTitle}
                        </span>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Page {para.pageNumber}
                        </span>
                        {hlVisible && hl && (
                          <span
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                              COLOR_GROUP_BADGE_CLASSES[isSelected ? "indigo" : hl.colorGroup]
                            )}
                          >
                            {HIGHLIGHT_CATEGORY_META[hl.highlightCategory].label}
                            {hl.historicalQuestionCount > 0 &&
                              ` • ${hl.historicalQuestionCount} PYQ${hl.historicalQuestionCount > 1 ? "s" : ""}`}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleBookmarkParagraph(para);
                        }}
                        aria-label={isBookmarked ? "Remove paragraph bookmark" : "Bookmark paragraph"}
                        className="cursor-pointer rounded p-1 text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--color-primary)]"
                      >
                        {isBookmarked ? (
                          <BookmarkCheck className="h-4 w-4 text-[var(--color-primary)]" />
                        ) : (
                          <Bookmark className="h-4 w-4" />
                        )}
                      </button>
                    </div>

                    <p
                      style={fontScaleStyle}
                      className="text-[var(--text-primary)] font-hindi-safe"
                    >
                      {highlightMatchText(para.textContent)}
                    </p>

                    {para.formulaDisplay && (
                      <div className="mt-3 rounded-[var(--radius-md)] border border-emerald-300/70 bg-emerald-50/70 px-3.5 py-2.5 font-mono text-sm font-semibold text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                        {para.formulaDisplay}
                      </div>
                    )}

                    {para.tableData && (
                      <div className="mt-3 overflow-x-auto rounded-[var(--radius-md)] border border-[var(--border-default)]">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-[var(--bg-subtle)] text-[var(--text-primary)]">
                            <tr>
                              {para.tableData.headers.map((h) => (
                                <th key={h} className="px-3 py-2 font-semibold">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-default)] bg-[var(--bg-surface)]">
                            {para.tableData.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td
                                    key={ci}
                                    className="px-3 py-1.5 font-mono text-[var(--text-secondary)]"
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {para.diagramMeta && (
                      <div className="mt-3 rounded-[var(--radius-md)] border border-dashed border-indigo-300 bg-indigo-50/40 p-3 dark:border-indigo-800 dark:bg-indigo-950/20">
                        <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                          {para.diagramMeta.title}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {para.diagramMeta.caption}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {para.diagramMeta.labels.map((lbl) => (
                            <span
                              key={lbl}
                              className="rounded border border-indigo-200 bg-white px-2 py-0.5 text-[11px] font-medium text-indigo-900 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-200"
                            >
                              {lbl}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-2.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                      <span>ID: {para.paragraphId}</span>
                      <span className="font-medium text-[var(--color-primary)] opacity-85 group-hover:opacity-100">
                        Click to inspect CBSE PYQs →
                      </span>
                    </div>
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>
    </div>
  );
}
