import { NextResponse } from "next/server";
import { generateQuestionExplanation } from "@/lib/exam-intelligence/answer-engine";
import { findRelatedQuestions, getAllQuestions, getResourceById } from "@/lib/exam-intelligence/question-store";
import { checkRateLimit } from "@/lib/security/rate-limit";

export async function GET(
  request: Request,
  context: { params: Promise<{ questionId: string }> }
) {
  const { questionId } = await context.params;
  const { searchParams } = new URL(request.url);
  const language = searchParams.get("language") === "Hindi" ? "Hindi" : "English";

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit({
    key: `pyq-answer:${ip}`,
    maxRequests: 30,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Rate limit reached. Retry in ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  const question = getAllQuestions().find((q) => q.id === questionId);
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const answer = await generateQuestionExplanation({
    question,
    language,
  });

  const resource = getResourceById(question.sourceDocumentId);
  const similarQuestions = findRelatedQuestions(question, 4);

  return NextResponse.json({
    question,
    officialAnswer: question.officialAnswer ?? null,
    resolvedAnswer: answer,
    sourceDocument: resource ?? null,
    similarQuestions,
  });
}
