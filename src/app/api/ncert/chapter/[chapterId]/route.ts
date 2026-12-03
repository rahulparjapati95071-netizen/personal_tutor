import { NextResponse } from "next/server";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import { getNcertChapterContent, type NcertMedium } from "@/services/exam-intelligence";

function resolveSubjectForChapter(chapterId: string, subjectHint?: string | null) {
  if (subjectHint) {
    const s = getExamSubjectById(subjectHint);
    if (s) return s;
  }
  const candidateIds = [
    "c10-math-standard", "c10-math-basic", "c10-science", "c10-social-science",
    "c10-english", "c10-hindi-a", "c10-hindi-b", "c10-it", "c10-ai",
    "c12-physics", "c12-chemistry", "c12-biology", "c12-math", "c12-applied-math",
    "c12-accountancy", "c12-business-studies", "c12-economics", "c12-history",
    "c12-geography", "c12-political-science", "c12-sociology", "c12-psychology",
    "c12-cs", "c12-ip", "c12-english-core",
  ];
  for (const id of candidateIds) {
    const s = getExamSubjectById(id);
    if (s?.chapters.some((c) => c.id === chapterId)) return s;
  }
  return undefined;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ chapterId: string }> }
) {
  const { chapterId } = await context.params;
  const { searchParams } = new URL(request.url);
  const subjectHint = searchParams.get("subject");
  const mediumParam = searchParams.get("medium")?.trim().toLowerCase();
  const medium: NcertMedium =
    mediumParam === "hi" || mediumParam === "hindi" ? "Hindi" : "English";

  const subject = resolveSubjectForChapter(chapterId, subjectHint);
  if (!subject) {
    return NextResponse.json({ error: "NCERT chapter not found." }, { status: 404 });
  }

  const content = getNcertChapterContent({
    classLevel: subject.classLevel as ExamClassLevel,
    subjectId: subject.id,
    chapterId,
    medium,
  });

  if (!content) {
    return NextResponse.json({ error: "Chapter content unavailable." }, { status: 404 });
  }

  return NextResponse.json(content);
}
