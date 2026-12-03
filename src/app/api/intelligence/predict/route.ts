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
  requestedCount: z.number().int().min(1).max(20).default(8),
  useAiSynthesis: z.boolean().default(true),
  modelOverrideId: z.string().max(60).optional(),
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit({
    key: `intel-predict:${ip}`,
    maxRequests: 12,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Please wait ${rate.retryAfterSeconds}s before running another prediction.` },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid prediction request." }, { status: 400 });
    }

    const report = await generateNcertChapterAnalysisReport(parsed.data);
    if (!report) {
      return NextResponse.json(
        { error: "Subject or chapter mismatch." },
        { status: 404 }
      );
    }

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Prediction generation failed." },
      { status: 500 }
    );
  }
}
