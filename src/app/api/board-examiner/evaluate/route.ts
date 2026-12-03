import { NextResponse } from "next/server";
import { z } from "zod";
import { evaluateBoardAnswer } from "@/lib/ai/board-examiner";
import { getAllQuestions } from "@/lib/exam-intelligence/question-store";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { logServerAiRequest } from "@/lib/security/server-usage";

const MAX_UPLOAD_BASE64_LEN = 8_000_000; // ~5.8 MB decoded binary

const examinerRequestSchema = z.object({
  uid: z.string().min(2).max(128).optional(),
  classLevel: z.enum(["Class 9", "Class 10", "Class 12"]),
  subject: z.string().min(2).max(80),
  chapter: z.string().min(2).max(140),
  questionId: z.string().max(200).optional(),
  questionText: z.string().min(5).max(3000),
  maxMarks: z.number().int().min(1).max(10),
  typedAnswer: z.string().max(6000).optional(),
  officialScheme: z.string().max(3000).optional(),
  fileBase64: z.string().max(MAX_UPLOAD_BASE64_LEN).optional(),
  fileMimeType: z
    .enum(["image/png", "image/jpeg", "image/webp", "application/pdf"])
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = examinerRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid question, marks, and answer or supported file (PNG/JPG/WEBP/PDF under 5MB)." },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (!data.typedAnswer?.trim() && !data.fileBase64) {
      return NextResponse.json(
        { error: "Upload a handwritten answer image/PDF or type your answer to evaluate." },
        { status: 400 }
      );
    }

    const rate = checkRateLimit({
      key: `board-examiner:${data.uid || "anon"}`,
      maxRequests: 15,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    let officialScheme = data.officialScheme;
    if (!officialScheme && data.questionId) {
      const match = getAllQuestions().find((q) => q.id === data.questionId);
      if (match?.officialAnswer?.sourceType === "official_marking_scheme") {
        officialScheme = match.officialAnswer.answerText;
      }
    }

    const report = await evaluateBoardAnswer({
      classLevel: data.classLevel,
      subject: data.subject,
      chapter: data.chapter,
      questionText: data.questionText,
      maxMarks: data.maxMarks,
      typedAnswer: data.typedAnswer,
      officialScheme,
      fileBase64: data.fileBase64,
      fileMimeType: data.fileMimeType,
    });

    await logServerAiRequest({
      uid: data.uid,
      feature: "board_examiner",
      model: process.env.AI_MODEL || "gemini-2.5-flash",
      success: report.handwritingReadable,
      estimatedCostInr: 0.12,
    });

    return NextResponse.json(report);
  } catch {
    return NextResponse.json(
      { error: "Unable to evaluate the answer right now. Please try again." },
      { status: 500 }
    );
  }
}
