import { NextResponse } from "next/server";
import { findRelatedQuestions, getAllQuestions, getResourceById } from "@/lib/exam-intelligence/question-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ questionId: string }> }
) {
  const { questionId } = await context.params;
  const question = getAllQuestions().find((q) => q.id === questionId);
  if (!question) {
    return NextResponse.json({ error: "Question not found." }, { status: 404 });
  }

  const resource = getResourceById(question.sourceDocumentId);
  const similar = findRelatedQuestions(question, 5);

  return NextResponse.json({
    question,
    sourceDocument: resource ?? null,
    similarQuestions: similar,
  });
}
