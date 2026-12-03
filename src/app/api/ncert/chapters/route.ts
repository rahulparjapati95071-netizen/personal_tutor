import { NextResponse } from "next/server";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { getNcertChaptersForSelection, type NcertMedium } from "@/services/exam-intelligence";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clsParam = searchParams.get("class")?.trim();
  const subjectId = searchParams.get("subject")?.trim() || "c10-math-standard";
  const mediumParam = searchParams.get("medium")?.trim().toLowerCase();

  const classLevel: ExamClassLevel =
    clsParam === "12" || clsParam === "Class 12" ? "Class 12" : "Class 10";
  const medium: NcertMedium =
    mediumParam === "hi" || mediumParam === "hindi" ? "Hindi" : "English";

  const res = getNcertChaptersForSelection({
    classLevel,
    subjectId,
    medium,
  });

  if (!res.subject) {
    return NextResponse.json(
      { error: "Subject not found for the selected class." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    classLevel,
    subjectId: res.subject.id,
    subjectName: res.subject.name,
    medium,
    hindiNotice: res.hindiNotice ?? null,
    chapters: res.chapters,
  });
}
