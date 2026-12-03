"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  FileUp,
  Loader2,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  segmentPdfPageIntoParagraphs,
  type PdfTextChunk,
} from "@/services/exam-intelligence/extraction/pdf-text-extractor";
import type { NcertParagraph } from "@/services/exam-intelligence/types";
import { cn } from "@/lib/utils";

interface NcertLocalPdfReaderProps {
  chapterId: string;
  chapterName: string;
  topicKeywords: Array<{ conceptId: string; keywords: string[] }>;
  selectedParagraphId?: string;
  onSelectParagraph: (paragraph: NcertParagraph) => void;
}

export function NcertLocalPdfReader({
  chapterId,
  chapterName,
  topicKeywords,
  selectedParagraphId,
  onSelectParagraph,
}: NcertLocalPdfReaderProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pdfDoc, setPdfDoc] = useState<unknown>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pageParagraphs, setPageParagraphs] = useState<NcertParagraph[]>([]);
  const [pageSize, setPageSize] = useState({ width: 680, height: 960 });

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a valid PDF file downloaded from ncert.nic.in.");
      return;
    }

    setLoading(true);
    setError(null);
    setFileName(file.name);
    setPageNumber(1);

    try {
      const buffer = await file.arrayBuffer();
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
      const task = pdfjs.getDocument({
        data: new Uint8Array(buffer),
        cMapUrl: "/pdfjs/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "/pdfjs/standard_fonts/",
      });
      const doc = await task.promise;
      setPdfDoc(doc);
      setNumPages(doc.numPages);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not read this PDF file."
      );
      setPdfDoc(null);
    } finally {
      setLoading(false);
    }
  }

  // Render active page + extract real text layer coordinates
  useEffect(() => {
    let cancelled = false;
    async function renderPage() {
      if (!pdfDoc || !canvasRef.current) return;
      try {
        const typedDoc = pdfDoc as {
          getPage: (n: number) => Promise<{
            getViewport: (o: { scale: number }) => { width: number; height: number };
            render: (o: { canvasContext: CanvasRenderingContext2D; viewport: unknown }) => {
              promise: Promise<void>;
            };
            getTextContent: () => Promise<{
              items: Array<{
                str?: string;
                transform?: number[];
                width?: number;
                height?: number;
              }>;
            }>;
          }>;
        };
        const page = await typedDoc.getPage(pageNumber);
        const viewport = page.getViewport({ scale });
        if (cancelled || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        setPageSize({ width: viewport.width, height: viewport.height });

        await page.render({ canvasContext: ctx, viewport }).promise;
        const textContent = await page.getTextContent();
        if (cancelled) return;

        const baseVp = page.getViewport({ scale: 1 });
        const chunks: PdfTextChunk[] = [];
        for (const item of textContent.items) {
          if (!item.str || !item.transform) continue;
          const xPx = item.transform[4];
          const yFromBottom = item.transform[5];
          const hPx = Math.abs(item.height || item.transform[3] || 12);
          const wPx = Math.max(8, item.width || item.str.length * 5);
          const yTop = baseVp.height - yFromBottom - hPx;

          chunks.push({
            str: item.str,
            x: Math.max(0, Math.min(1, xPx / baseVp.width)),
            y: Math.max(0, Math.min(1, yTop / baseVp.height)),
            width: Math.max(0.02, Math.min(1, wPx / baseVp.width)),
            height: Math.max(0.012, Math.min(0.2, hPx / baseVp.height)),
          });
        }

        const extracted = segmentPdfPageIntoParagraphs({
          chapterId,
          pageNumber,
          chunks,
          topicKeywords,
        });
        setPageParagraphs(extracted);
      } catch {
        if (!cancelled) {
          setPageParagraphs([]);
        }
      }
    }
    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNumber, scale, chapterId, topicKeywords]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-subtle)] p-3">
        <div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">
            Student-Loaded Authorised NCERT Chapter PDF ({chapterName})
          </p>
          <p className="text-[11px] text-[var(--text-secondary)]">
            Stays 100% locally in your browser (respecting NCERT copyright). Real PDF text coordinates are extracted for PYQ click-mapping.
          </p>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-primary-hover)]">
          <FileUp className="h-3.5 w-3.5" />
          <span>{fileName ? "Change NCERT PDF" : "Open Your NCERT PDF"}</span>
          <input
            type="file"
            accept="application/pdf"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {error && (
        <div className="rounded-[var(--radius-md)] border border-red-300 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200">
          {error}
        </div>
      )}

      {!pdfDoc && !loading && (
        <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-8 text-center">
          <Sparkles className="mx-auto mb-2 h-7 w-7 text-[var(--color-primary)]" />
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            Load your downloaded NCERT chapter PDF to map live textbook paragraphs
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs text-[var(--text-secondary)]">
            Download the official free student chapter from ncert.nic.in and select it above. Every extracted paragraph becomes clickable with real bounding boxes.
          </p>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--text-secondary)]">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
          <span>Rendering PDF & extracting selectable paragraph coordinates...</span>
        </div>
      )}

      {Boolean(pdfDoc) && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
                disabled={pageNumber <= 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-xs font-medium text-[var(--text-primary)]">
                Page {pageNumber} / {numPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
                disabled={pageNumber >= numPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Badge variant="primary">
                {pageParagraphs.filter((p) => p.associatedConcepts.length > 0).length} concept paragraphs on page
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setScale((s) => Math.max(0.7, Number((s - 0.15).toFixed(2))))}
                aria-label="Zoom out"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <span className="text-xs font-mono text-[var(--text-secondary)]">
                {Math.round(scale * 100)}%
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setScale((s) => Math.min(2.0, Number((s + 0.15).toFixed(2))))}
                aria-label="Zoom in"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="overflow-auto rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-slate-100 p-4 dark:bg-slate-900/60">
            <div
              className="relative mx-auto shadow-md"
              style={{ width: pageSize.width, height: pageSize.height }}
            >
              <canvas ref={canvasRef} className="block bg-white" />

              {pageParagraphs.map((para) => {
                const isConcept = para.associatedConcepts.length > 0;
                const isSelected = para.paragraphId === selectedParagraphId;
                return (
                  <button
                    key={para.paragraphId}
                    type="button"
                    onClick={() => onSelectParagraph(para)}
                    title={para.textContent.slice(0, 120)}
                    style={{
                      left: `${para.boundingRect.x * 100}%`,
                      top: `${para.boundingRect.y * 100}%`,
                      width: `${para.boundingRect.width * 100}%`,
                      height: `${para.boundingRect.height * 100}%`,
                    }}
                    className={cn(
                      "absolute cursor-pointer rounded-[3px] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600",
                      isSelected
                        ? "border-2 border-indigo-600 bg-indigo-500/20 ring-2 ring-indigo-500/50"
                        : isConcept
                          ? "border border-amber-500/80 bg-amber-400/15 hover:bg-amber-400/30"
                          : "border border-transparent hover:border-sky-400/70 hover:bg-sky-400/10"
                    )}
                  />
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
