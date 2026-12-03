import { NextResponse } from "next/server";
import { z } from "zod";
import { generateQuestionExplanation } from "@/lib/exam-intelligence/answer-engine";
import { getAllQuestions } from "@/lib/exam-intelligence/question-store";
import { checkRateLimit } from "@/lib/security/rate-limit";

const explainSchema = z.object({
  uid: z.string().min(2).max(128).optional(),
  questionId: z.string().min(2).max(200),
  language: z.enum(["English", "Hindi"]).default("English"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = explainSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid question explanation request." },
        { status: 400 }
      );
    }

    const rate = checkRateLimit({
      key: `exam-explain:${parsed.data.uid || "anon"}`,
      maxRequests: 25,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Please wait ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const question = getAllQuestions().find((q) => q.id === parsed.data.questionId);
    if (!question) {
      return NextResponse.json(
        { error: "Question not found in extracted repository." },
        { status: 404 }
      );
    }

    const answer = await generateQuestionExplanation({
      question,
      language: parsed.data.language,
    });

    return NextResponse.json({
      questionId: question.id,
      answer,
      officialAnswer: question.officialAnswer ?? null,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to generate explanation right now." },
      { status: 500 }
    );
  }
}
