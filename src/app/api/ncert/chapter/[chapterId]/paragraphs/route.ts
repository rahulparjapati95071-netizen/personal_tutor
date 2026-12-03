import { NextResponse } from "next/server";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import { getNcertChapterContent, type NcertMedium } from "@/services/exam-intelligence";

export async function GET(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  const { chapterId } = await context.params;
  const { searchParams } = new URL(request.url);
  const subjectId = searchParams.get("subject")?.trim() || "";
  const mediumParam = searchParams.get("medium")?.trim().toLowerCase();
  const medium: NcertMedium =
    mediumParam === "hi" || mediumParam === "hindi" ? "Hindi" : "English";

  const subject = subjectId ? getExamSubjectById(subjectId) : undefined;
  if (!subject) {
    return NextResponse.json(
      { error: "Please provide a valid subject query parameter." },
      { status: 400 }
    );
  }

  const content = getNcertChapterContent({
    classLevel: subject.classLevel as ExamClassLevel,
    subjectId: subject.id,
    chapterId,
    medium,
  });

  if (!content) {
    return NextResponse.json({ error: "Chapter paragraphs not found." }, { status: 404 });
  }

  return NextResponse.json({
    chapterId,
    medium,
    pageCount: content.document.pageCount,
    paragraphs: content.paragraphs,
  });
}
