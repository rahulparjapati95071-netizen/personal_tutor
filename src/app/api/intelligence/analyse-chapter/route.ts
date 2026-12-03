import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { generateNcertChapterAnalysisReport } from "@/services/exam-intelligence";

const schema = z.object({
  classLevel: z.enum(["Class 10", "Class 12"]),
  academicSession: z.enum(["2026-27", "2025-26"]).default("2026-27"),
  subjectId: z.string().min(2).max(60),
  chapterId: z.string().min(2).max(80),
  medium: z.enum(["English", "Hindi"]).default("English"),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit({
    key: `intel-analyse:${ip}`,
    maxRequests: 25,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid chapter analysis parameters." }, { status: 400 });
    }

    const report = await generateNcertChapterAnalysisReport({
      ...parsed.data,
      requestedCount: 6,
      useAiSynthesis: false,
    });

    if (!report) {
      return NextResponse.json(
        { error: "Subject or chapter not found for the selected class." },
        { status: 404 }
      );
    }

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Unable to analyse chapter right now." },
      { status: 500 }
    );
  }
}
