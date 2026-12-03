import { NextResponse } from "next/server";
import { z } from "zod";
import { generateQuizQuestions } from "@/lib/ai/quiz-generator";
import { checkRateLimit } from "@/lib/security/rate-limit";

const quizRequestSchema = z.object({
  uid: z.string().min(3),
  classLevel: z.enum(["Class 9", "Class 10", "Class 12"]),
  subjectId: z.enum(["math", "science", "social-science", "english", "hindi"]),
  chapterId: z.string().optional(),
  count: z.number().int().min(1).max(30),
  difficulty: z.enum(["easy", "medium", "hard", "mixed"]),
  questionType: z.enum([
    "mcq",
    "true_false",
    "fill_blank",
    "short_answer",
    "numerical",
    "mixed",
  ]),
  language: z.enum(["en", "hi", "hinglish"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = quizRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid quiz configuration selected." },
        { status: 400 }
      );
    }

    const rate = checkRateLimit({
      key: `quiz:${parsed.data.uid}`,
      maxRequests: 12,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Please wait a moment before generating another quiz." },
        { status: 429 }
      );
    }

    const result = await generateQuizQuestions(parsed.data);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Unable to generate quiz questions right now." },
      { status: 500 }
    );
  }
}
