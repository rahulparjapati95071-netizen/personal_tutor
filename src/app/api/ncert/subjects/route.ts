import { NextResponse } from "next/server";
import type { ExamClassLevel } from "@/lib/exam-intelligence/types";
import { getNcertSubjects } from "@/services/exam-intelligence";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const clsParam = searchParams.get("class")?.trim();
  const classLevel: ExamClassLevel =
    clsParam === "12" || clsParam === "Class 12" ? "Class 12" : "Class 10";

  const subjects = getNcertSubjects(classLevel).map((s) => ({
    id: s.id,
    name: s.name,
    nameHi: s.nameHi,
    code: s.code,
    stream: s.stream,
    supportedMediums: s.supportedMediums,
    chaptersCount: s.chapters.length,
    curriculumYear: s.curriculumYear,
    officialSyllabusUrl: s.officialSyllabusUrl,
  }));

  return NextResponse.json({ classLevel, subjects });
}
