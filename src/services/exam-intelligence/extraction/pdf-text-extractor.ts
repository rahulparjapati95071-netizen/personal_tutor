import type { NcertParagraph } from "../types";
import { detectLanguageScript, tokenizeBilingual } from "../preprocessing/text-normalizer";

export interface PdfTextChunk {
  str: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1 (top-left origin)
  width: number;
  height: number;
}

/**
 * Groups raw PDF.js text items from a single page into coherent selectable paragraphs
 * with real bounding boxes, text offsets, and automatic concept-tag attachment.
 */
export function segmentPdfPageIntoParagraphs(params: {
  chapterId: string;
  pageNumber: number;
  chunks: PdfTextChunk[];
  topicKeywords: Array<{ conceptId: string; keywords: string[] }>;
  startingOffset?: number;
}): NcertParagraph[] {
  const { chapterId, pageNumber, chunks, topicKeywords } = params;
  if (chunks.length === 0) return [];

  // Sort top-to-bottom, left-to-right
  const sorted = [...chunks]
    .filter((c) => c.str.trim().length > 0)
    .sort((a, b) => (Math.abs(a.y - b.y) > 0.012 ? a.y - b.y : a.x - b.x));

  // Cluster into lines first
  const lines: Array<{ y: number; height: number; items: PdfTextChunk[] }> = [];
  for (const item of sorted) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - item.y) <= Math.max(0.012, last.height * 0.65)) {
      last.items.push(item);
    } else {
      lines.push({ y: item.y, height: item.height || 0.015, items: [item] });
    }
  }

  // Merge adjacent lines separated by small vertical gaps into paragraphs
  const blocks: Array<{ lines: typeof lines }> = [];
  for (const line of lines) {
    const prevBlock = blocks[blocks.length - 1];
    const prevLine = prevBlock?.lines[prevBlock.lines.length - 1];
    const gap = prevLine ? line.y - (prevLine.y + prevLine.height) : 1;
    if (prevBlock && gap >= -0.005 && gap <= 0.022) {
      prevBlock.lines.push(line);
    } else {
      blocks.push({ lines: [line] });
    }
  }

  let offsetCursor = params.startingOffset ?? 0;
  const paragraphs: NcertParagraph[] = [];

  blocks.forEach((block, idx) => {
    const allItems = block.lines.flatMap((l) => l.items);
    const textContent = block.lines
      .map((l) =>
        l.items
          .sort((a, b) => a.x - b.x)
          .map((i) => i.str)
          .join(" ")
      )
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();

    if (textContent.length < 18) return;

    const minX = Math.max(0, Math.min(...allItems.map((i) => i.x)));
    const minY = Math.max(0, Math.min(...allItems.map((i) => i.y)));
    const maxX = Math.min(1, Math.max(...allItems.map((i) => i.x + i.width)));
    const maxY = Math.min(1, Math.max(...allItems.map((i) => i.y + i.height)));

    const tokens = new Set(tokenizeBilingual(textContent));
    const lower = textContent.toLowerCase();
    const matchedConcepts: string[] = [];

    for (const tk of topicKeywords) {
      const hit = tk.keywords.some((kw) => {
        const k = kw.toLowerCase();
        return lower.includes(k) || tokens.has(k);
      });
      if (hit) matchedConcepts.push(tk.conceptId);
    }

    const start = offsetCursor;
    const end = start + textContent.length;
    offsetCursor = end + 1;

    paragraphs.push({
      paragraphId: `${chapterId}-pdf-p${pageNumber}-b${idx + 1}`,
      chapterId,
      sectionId: `${chapterId}-pdf-sec-${pageNumber}`,
      sectionNumber: `P.${pageNumber}`,
      sectionTitle: `PDF Page ${pageNumber}`,
      pageNumber,
      orderIndex: idx,
      contentKind: textContent.length < 75 ? "heading" : "paragraph",
      textContent,
      language: detectLanguageScript(textContent),
      boundingRect: {
        x: Number(minX.toFixed(4)),
        y: Number(minY.toFixed(4)),
        width: Number(Math.max(0.05, maxX - minX).toFixed(4)),
        height: Number(Math.max(0.02, maxY - minY).toFixed(4)),
      },
      textOffsets: { start, end },
      associatedConcepts: matchedConcepts,
      ocrConfidence: 0.96,
    });
  });

  return paragraphs;
}
