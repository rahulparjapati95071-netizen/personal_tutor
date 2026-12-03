"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Search,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type {
  ExamResourceRecord,
  ExtractedPYQQuestion,
} from "@/lib/exam-intelligence/types";
import { cn } from "@/lib/utils";
import { QuestionDetailPanel } from "./QuestionDetailPanel";
import { ResourceSourceBadge } from "./ResourceSourceBadge";

type HighlightCategory = "multi_year" | "official_ms" | "chapter_match" | "standard";

function getHighlightCategory(
  q: ExtractedPYQQuestion,
  selectedChapterId?: string
): HighlightCategory {
  if (q.repeatYears && q.repeatYears.length > 1) return "multi_year";
  if (selectedChapterId && q.chapterId === selectedChapterId) return "chapter_match";
  if (q.officialAnswer?.sourceType === "official_marking_scheme") return "official_ms";
  return "standard";
}

const HIGHLIGHT_STYLES: Record<HighlightCategory, string> = {
  multi_year:
    "border-amber-500/80 bg-amber-400/18 hover:bg-amber-400/30 text-amber-900 dark:text-amber-100",
  chapter_match:
    "border-indigo-500/80 bg-indigo-500/15 hover:bg-indigo-500/28 text-indigo-950 dark:text-indigo-100",
  official_ms:
    "border-emerald-500/80 bg-emerald-500/15 hover:bg-emerald-500/28 text-emerald-950 dark:text-emerald-100",
  standard:
    "border-sky-500/70 bg-sky-400/12 hover:bg-sky-400/25 text-sky-950 dark:text-sky-100",
};

interface PDFQuestionHighlightProps {
  question: ExtractedPYQQuestion;
  selected: boolean;
  category: HighlightCategory;
  onSelect: (q: ExtractedPYQQuestion) => void;
}

export function PDFQuestionHighlight({
  question,
  selected,
  category,
  onSelect,
}: PDFQuestionHighlightProps) {
  const loc = question.location;
  if (!loc) return null;

  return (
    <button
      type="button"
      onClick={() => onSelect(question)}
      aria-label={`Select ${question.questionNumber} (${question.marks} marks)`}
      style={{
        left: `${loc.x * 100}%`,
        top: `${loc.y * 100}%`,
        width: `${loc.width * 100}%`,
        height: `${loc.height * 100}%`,
      }}
      className={cn(
        "absolute rounded-[4px] border-2 transition-all cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)]",
        HIGHLIGHT_STYLES[category],
        selected && "ring-2 ring-[var(--color-primary)] ring-offset-1 shadow-md z-10"
      )}
    >
      <span className="inline-flex items-center gap-1 rounded-br-[4px] bg-slate-900/85 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
        {question.questionNumber} • {question.marks}M
      </span>
    </button>
  );
}

interface PDFReaderProps {
  resource: ExamResourceRecord | null;
  questions: ExtractedPYQQuestion[];
  selectedChapterId?: string;
  uid?: string;
  preferredLanguage: "English" | "Hindi";
  bookmarkedIds: Set<string>;
  onToggleBookmark: (q: ExtractedPYQQuestion) => void;
  onPracticeSimilar: (q: ExtractedPYQQuestion) => void;
}

export function PDFReader({
  resource,
  questions,
  selectedChapterId,
  uid,
  preferredLanguage,
  bookmarkedIds,
  onToggleBookmark,
  onPracticeSimilar,
}: PDFReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pdfDoc, setPdfDoc] = useState<unknown>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [showHighlights, setShowHighlights] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedQuestion, setSelectedQuestion] = useState<ExtractedPYQQuestion | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [pageViewport, setPageViewport] = useState<{ width: number; height: number }>({
    width: 680,
    height: 960,
  });

  // Load PDF document via SSRF-guarded proxy
  useEffect(() => {
    let cancelled = false;
    let activeTask: { destroy?: () => Promise<void> } | null = null;

    async function load() {
      if (!resource) {
        setPdfDoc(null);
        setNumPages(0);
        return;
      }
      setLoadingPdf(true);
      setPdfError(null);
      setPageNumber(1);
      setSelectedQuestion(questions[0] ?? null);

      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";

        const proxyUrl = `/api/exam-intelligence/pdf?documentId=${encodeURIComponent(
          resource.documentId
        )}`;
        const loadingTask = pdfjs.getDocument({
          url: proxyUrl,
          cMapUrl: "/pdfjs/cmaps/",
          cMapPacked: true,
          standardFontDataUrl: "/pdfjs/standard_fonts/",
        });
        activeTask = loadingTask;
        const doc = await loadingTask.promise;
        if (!cancelled) {
          setPdfDoc(doc);
          setNumPages(doc.numPages);
        }
      } catch (err) {
        if (!cancelled) {
          setPdfError(
            err instanceof Error
              ? err.message
              : "Could not render PDF directly in browser. You can still inspect extracted questions or open the official CBSE link."
          );
        }
      } finally {
        if (!cancelled) setLoadingPdf(false);
      }
    }

    load();
    return () => {
      cancelled = true;
      if (activeTask && typeof activeTask.destroy === "function") {
        activeTask.destroy().catch(() => {});
      }
    };
  }, [resource, questions]);

  // Render active page onto canvas
  useEffect(() => {
    let cancelled = false;
    let renderTask: { cancel?: () => void; promise: Promise<void> } | null = null;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;
      try {
        const typedDoc = pdfDoc as {
          getPage: (n: number) => Promise<{
            getViewport: (opts: { scale: number }) => { width: number; height: number };
            render: (opts: {
              canvasContext: CanvasRenderingContext2D;
              viewport: { width: number; height: number };
              transform?: number[];
              canvas: HTMLCanvasElement;
            }) => { cancel?: () => void; promise: Promise<void> };
          }>;
        };
        const page = await typedDoc.getPage(pageNumber);
        if (cancelled || !canvasRef.current) return;

        const viewport = page.getViewport({ scale });
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        canvas.width = Math.floor(viewport.width * dpr);
        canvas.height = Math.floor(viewport.height * dpr);
        canvas.style.width = `${Math.floor(viewport.width)}px`;
        canvas.style.height = `${Math.floor(viewport.height)}px`;
        setPageViewport({
          width: Math.floor(viewport.width),
          height: Math.floor(viewport.height),
        });

        renderTask = page.render({
          canvasContext: ctx,
          viewport,
          transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
          canvas,
        });
        await renderTask.promise;
      } catch {
        // Ignore cancelled render
      }
    }

    renderPage();
    return () => {
      cancelled = true;
      if (renderTask && typeof renderTask.cancel === "function") {
        renderTask.cancel();
      }
    };
  }, [pdfDoc, pageNumber, scale]);

  const pageQuestions = useMemo(() => {
    return questions.filter((q) => q.sourcePage === pageNumber);
  }, [questions, pageNumber]);

  const filteredQuestions = useMemo(() => {
    const s = searchTerm.trim().toLowerCase();
    if (!s) return questions;
    return questions.filter(
      (q) =>
        q.questionText.toLowerCase().includes(s) ||
        q.questionNumber.toLowerCase().includes(s) ||
        q.chapter.toLowerCase().includes(s) ||
        q.topic.toLowerCase().includes(s)
    );
  }, [questions, searchTerm]);

  function handleSelectQuestion(q: ExtractedPYQQuestion) {
    setSelectedQuestion(q);
    if (q.sourcePage && q.sourcePage !== pageNumber && q.sourcePage <= (numPages || q.sourcePage)) {
      setPageNumber(q.sourcePage);
    }
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setMobileSheetOpen(true);
    }
  }

  if (!resource) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            No paper selected for the Interactive PDF Reader
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Choose any paper from the PYQ Library tab to open its official CBSE PDF with clickable
            question highlights.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <ResourceSourceBadge status={resource.verificationStatus} />
              <Badge variant="default">
                {resource.examinationYear} • {resource.medium}
              </Badge>
            </div>
            <h3 className="mt-1 truncate text-sm font-semibold text-[var(--text-primary)]">
              {resource.title}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              disabled={pageNumber <= 1}
              aria-label="Previous PDF page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2 text-xs font-medium text-[var(--text-secondary)]">
              Page {pageNumber} / {numPages || resource.pageCount || "?"}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setPageNumber((p) => Math.min(numPages || p, p + 1))}
              disabled={numPages > 0 && pageNumber >= numPages}
              aria-label="Next PDF page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => setScale((s) => Math.max(0.75, Number((s - 0.15).toFixed(2))))}
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <span className="min-w-[44px] text-center text-xs font-mono text-[var(--text-secondary)]">
              {Math.round(scale * 100)}%
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>

            <Button
              size="sm"
              variant={showHighlights ? "primary" : "outline"}
              onClick={() => setShowHighlights((v) => !v)}
            >
              {showHighlights ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              <span className="hidden sm:inline">Highlights</span>
            </Button>

            <a
              href={`/api/exam-intelligence/pdf?documentId=${encodeURIComponent(resource.documentId)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
              title="Open PDF in new tab"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">PDF</span>
            </a>

            {resource.downloadUrl && (
              <a
                href={resource.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                title="Official CBSE Source"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Highlight Legend & In-Document Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-[var(--text-muted)]">Highlight Legend:</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-amber-500 bg-amber-400/25" />
            Multi-year repeat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-indigo-500 bg-indigo-500/20" />
            Selected chapter
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-emerald-500 bg-emerald-500/20" />
            Official marking scheme
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs border-2 border-sky-500 bg-sky-400/20" />
            Indexed question
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions in this paper..."
            aria-label="Search extracted questions in paper"
            className="h-8 w-full rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] pl-8 pr-2.5 text-xs"
          />
        </div>
      </div>

      {/* Main Split Pane */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(340px,1fr)] lg:items-start">
        {/* Left: PDF Canvas + Overlay + Question Strip */}
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <div className="relative flex min-h-[480px] items-start justify-center overflow-auto bg-[var(--bg-subtle)] p-3 sm:p-4">
              {loadingPdf ? (
                <div className="flex flex-col items-center justify-center py-24 text-sm text-[var(--text-secondary)]">
                  <Loader2 className="mb-2 h-6 w-6 animate-spin text-[var(--color-primary)]" />
                  <span>Loading official CBSE PDF securely...</span>
                </div>
              ) : pdfError ? (
                <div className="flex max-w-md flex-col items-center justify-center py-16 text-center">
                  <AlertCircle className="mb-2 h-7 w-7 text-[var(--color-warning)]" />
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    PDF stream unavailable in preview
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{pdfError}</p>
                </div>
              ) : (
                <div
                  className="relative shadow-[var(--shadow-md)] bg-white"
                  style={{ width: pageViewport.width, height: pageViewport.height }}
                >
                  <canvas ref={canvasRef} className="block" />
                  {showHighlights &&
                    pageQuestions.map((q) => (
                      <PDFQuestionHighlight
                        key={q.id}
                        question={q}
                        selected={selectedQuestion?.id === q.id}
                        category={getHighlightCategory(q, selectedChapterId)}
                        onSelect={handleSelectQuestion}
                      />
                    ))}
                </div>
              )}
            </div>
          </Card>

          {/* Extracted Questions Navigator Strip */}
          {filteredQuestions.length > 0 && (
            <Card>
              <CardContent className="p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Extracted Questions in Paper ({filteredQuestions.length})
                  </p>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Click to jump to page & answer
                  </span>
                </div>
                <div className="flex max-h-56 flex-col gap-1.5 overflow-y-auto pr-1">
                  {filteredQuestions.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => handleSelectQuestion(q)}
                      className={cn(
                        "flex items-start justify-between gap-3 rounded-[var(--radius-md)] border px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                        selectedQuestion?.id === q.id
                          ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)]"
                          : "border-[var(--border-default)] hover:bg-[var(--bg-subtle)]"
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <span className="font-semibold text-[var(--color-primary)]">
                          {q.questionNumber}
                        </span>{" "}
                        <span className="text-[var(--text-muted)]">
                          ({q.marks}M • p.{q.sourcePage} • {q.chapter})
                        </span>
                        <p className="mt-0.5 line-clamp-1 text-[var(--text-primary)] font-hindi-safe">
                          {q.questionText}
                        </p>
                      </div>
                      {q.officialAnswer && (
                        <Badge variant="success" className="shrink-0 text-[10px]">
                          Official MS
                        </Badge>
                      )}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right: Desktop Question Detail Panel */}
        <div className="hidden lg:block lg:sticky lg:top-20">
          <QuestionDetailPanel
            question={selectedQuestion}
            uid={uid}
            preferredLanguage={preferredLanguage}
            isBookmarked={
              selectedQuestion ? bookmarkedIds.has(selectedQuestion.id) : false
            }
            onToggleBookmark={onToggleBookmark}
            onPracticeSimilar={onPracticeSimilar}
            onSelectQuestion={handleSelectQuestion}
          />
        </div>
      </div>

      {/* Mobile Bottom Sheet for Clicked Question */}
      {mobileSheetOpen && selectedQuestion && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Question details and answer"
          className="fixed inset-0 z-50 flex items-end bg-black/50 lg:hidden"
        >
          <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-[var(--radius-xl)] bg-[var(--bg-main)] p-4 shadow-[var(--shadow-lg)]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                Question Details
              </span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close question panel"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <QuestionDetailPanel
              question={selectedQuestion}
              uid={uid}
              preferredLanguage={preferredLanguage}
              isBookmarked={bookmarkedIds.has(selectedQuestion.id)}
              onToggleBookmark={onToggleBookmark}
              onPracticeSimilar={(q) => {
                setMobileSheetOpen(false);
                onPracticeSimilar(q);
              }}
              onSelectQuestion={handleSelectQuestion}
            />
          </div>
        </div>
      )}
    </div>
  );
}
