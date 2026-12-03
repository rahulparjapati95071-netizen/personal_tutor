"use client";

import React from "react";
import { ExternalLink, FileText, Layers, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ExamResourceRecord } from "@/lib/exam-intelligence/types";
import { ResourceSourceBadge } from "./ResourceSourceBadge";

const CATEGORY_LABELS: Record<ExamResourceRecord["examinationType"], string> = {
  main_board_paper: "Main Board Paper",
  compartment_paper: "Compartment Paper",
  second_board_paper: "Second Board Paper",
  official_sample_paper: "Official SQP",
  official_marking_scheme: "Official Marking Scheme",
  official_curriculum: "Official 2026–27 Syllabus",
  official_question_bank: "Official Question Bank",
  third_party_reference: "Reference Material",
};

interface PYQDocumentCardProps {
  resource: ExamResourceRecord;
  extractedCount: number;
  onOpenReader: (resource: ExamResourceRecord) => void;
}

export function PYQDocumentCard({
  resource,
  extractedCount,
  onOpenReader,
}: PYQDocumentCardProps) {
  const canOpenInReader =
    resource.fileFormat === "pdf" ||
    (resource.fileFormat === "zip" && Boolean(resource.downloadUrl));

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-[var(--shadow-sm)]">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Badge variant="primary">{CATEGORY_LABELS[resource.examinationType]}</Badge>
          <ResourceSourceBadge status={resource.verificationStatus} />
        </div>
        <CardTitle className="mt-2 text-base leading-snug">{resource.title}</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3 text-xs text-[var(--text-secondary)]">
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Exam Year
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {resource.examinationYear} ({resource.academicYear})
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Medium & Format
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {resource.medium} • {resource.fileFormat.toUpperCase()}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              Extracted Questions
            </span>
            <span className="font-semibold text-[var(--text-primary)]">
              {extractedCount > 0 ? `${extractedCount} indexed` : "Link / Ready to view"}
            </span>
          </div>
          <div>
            <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
              OCR / Status
            </span>
            <span className="font-semibold text-[var(--text-primary)] capitalize">
              {resource.processingStatus}
              {resource.ocrStatus === "low_confidence_review" ? " (Review flag)" : ""}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canOpenInReader && (
            <Button
              size="sm"
              onClick={() => onOpenReader(resource)}
              className="flex-1"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              <span>Open Interactive PDF</span>
            </Button>
          )}
          {resource.downloadUrl && (
            <a
              href={resource.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
              title="Open original CBSE source URL"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Source</span>
            </a>
          )}
        </div>

        {resource.linkedMarkingSchemeId && (
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-success)]">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Matched with Official CBSE Marking Scheme</span>
          </p>
        )}
        {resource.ocrStatus === "low_confidence_review" && (
          <p className="flex items-center gap-1.5 text-[11px] text-[var(--color-warning)]">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Some pages flagged for Hindi/scan review; verify against original PDF.</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
