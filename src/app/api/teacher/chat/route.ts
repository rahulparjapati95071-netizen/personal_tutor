import { NextResponse } from "next/server";
import { z } from "zod";
import { getAIProvider } from "@/lib/ai/ai-provider";
import { retrieveCurriculumContext } from "@/lib/ai/curriculum-retrieval";
import { buildTeacherSystemPrompt } from "@/lib/ai/teaching-engine";
import { canSendTeacherMessage, type PlanTier } from "@/lib/ai/usage-manager";
import { checkRateLimit } from "@/lib/security/rate-limit";

const chatRequestSchema = z.object({
  uid: z.string().min(3),
  planId: z.enum(["free", "basic", "pro", "premium"]).optional(),
  usedToday: z.number().int().min(0).optional(),
  board: z.enum(["CBSE", "State Board", "Other"]),
  classLevel: z.enum(["Class 9", "Class 10", "Class 12"]),
  language: z.enum(["en", "hi", "hinglish"]),
  subjectId: z.enum(["math", "science", "social-science", "english", "hindi"]),
  chapterId: z.string().optional(),
  learningLevel: z.enum(["beginner", "intermediate", "advanced", "assess_me"]),
  mode: z.enum([
    "teach_me",
    "explain_simply",
    "step_by_step",
    "practice_with_me",
    "test_me",
    "revision_mode",
    "doubt_solving",
  ]),
  weakTopics: z.array(z.string()).max(6).optional(),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(3000),
      })
    )
    .min(1)
    .max(12),
  imageBase64: z.string().max(6_000_000).optional(),
  imageMimeType: z.enum(["image/png", "image/jpeg", "image/webp"]).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid question before sending." },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Rate limit per student (max 20 requests per minute)
    const rate = checkRateLimit({
      key: `teacher:${data.uid}`,
      maxRequests: 20,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `You're asking very quickly! Please wait ${rate.retryAfterSeconds}s and try again.`,
        },
        { status: 429 }
      );
    }

    // Plan daily limit check
    const usage = canSendTeacherMessage({
      planId: (data.planId ?? "free") as PlanTier,
      usedToday: data.usedToday ?? 0,
    });
    if (!usage.allowed) {
      return NextResponse.json(
        {
          error: `You have reached today's ${usage.limit} message limit for your current plan. You can continue reviewing chapters or upgrade in Billing.`,
        },
        { status: 429 }
      );
    }

    const provider = getAIProvider();
    if (!provider.isConfigured()) {
      return NextResponse.json(
        {
          error:
            "AI Teacher is not configured yet. Please add GEMINI_API_KEY in .env.local on the server.",
        },
        { status: 503 }
      );
    }

    const lesson = retrieveCurriculumContext({
      classLevel: data.classLevel,
      subjectId: data.subjectId,
      chapterId: data.chapterId,
    });

    const imageInstruction = data.imageBase64
      ? "The student attached a photo of a question/diagram. Read it carefully. If the handwriting or image is blurry or unclear, honestly say so and ask for a clearer photo instead of guessing."
      : undefined;

    const systemPrompt = buildTeacherSystemPrompt({
      board: data.board,
      classLevel: data.classLevel,
      language: data.language,
      subjectId: data.subjectId,
      learningLevel: data.learningLevel,
      mode: data.mode,
      lesson,
      weakTopics: data.weakTopics,
      learningObjective: imageInstruction,
    });

    const result = await provider.generate({
      systemPrompt,
      messages: data.messages,
      imageBase64: data.imageBase64,
      imageMimeType: data.imageMimeType,
    });

    return NextResponse.json({
      reply: result.text,
      sourceChapter: lesson.sourceLabel,
      mode: data.mode,
      provider: result.provider,
      model: result.model,
      remainingToday: Math.max(0, usage.remaining - 1),
    });
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    if (code === "AI_RATE_LIMITED") {
      return NextResponse.json(
        { error: "The AI teacher is busy right now. Please wait a few seconds and retry." },
        { status: 429 }
      );
    }
    if (code === "AI_TIMEOUT") {
      return NextResponse.json(
        { error: "The AI teacher took too long to respond. Please try a shorter question." },
        { status: 504 }
      );
    }
    return NextResponse.json(
      {
        error: "Your AI teacher is temporarily unavailable. Please try again in a moment.",
      },
      { status: 502 }
    );
  }
}
