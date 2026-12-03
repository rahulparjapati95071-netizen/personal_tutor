import { NextResponse } from "next/server";
import { findParagraphById, mapParagraphToHistoricalQuestions } from "@/services/exam-intelligence";

export async function GET(
  _request: Request,
  context: { params: Promise<{ paragraphId: string }> }
) {
  const { paragraphId } = await context.params;
  const found = findParagraphById(paragraphId);
  if (!found) {
    return NextResponse.json({ error: "Paragraph not found." }, { status: 404 });
  }

  const { mappings } = mapParagraphToHistoricalQuestions({
    paragraph: found.paragraph,
    classLevel: found.content.document.classLevel,
    subjectId: found.content.document.subjectId,
    chapterId: found.content.document.chapterId,
    maxResults: 20,
  });

  return NextResponse.json({
    paragraphId,
    totalMatched: mappings.length,
    questions: mappings,
  });
}
