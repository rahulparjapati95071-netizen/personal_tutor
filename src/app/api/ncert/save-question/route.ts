import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getAllQuestions } from "@/lib/exam-intelligence/question-store";
import {
  getFirebaseAdminApp,
  isFirebaseAdminConfigured,
  verifyStudentRequest,
} from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const saveQuestionSchema = z.object({
  questionId: z.string().min(2).max(200),
});

export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Server authentication unavailable; use client Firestore storage." },
      { status: 503 }
    );
  }

  const auth = await verifyStudentRequest(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rate = checkRateLimit({
    key: `ncert-save-q:${auth.uid}`,
    maxRequests: 30,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = saveQuestionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid question ID." }, { status: 400 });
    }

    const question = getAllQuestions().find((q) => q.id === parsed.data.questionId);
    if (!question) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const app = getFirebaseAdminApp();
    if (!app) {
      return NextResponse.json({ error: "Admin SDK unavailable." }, { status: 503 });
    }

    const db = getFirestore(app);
    const id = `bm-${question.id}`;
    const record = {
      id,
      questionId: question.id,
      classLevel: question.classLevel,
      subjectId: question.subjectId,
      subjectName: question.subjectName,
      chapter: question.chapter,
      year: question.year,
      examType: question.examType,
      marks: question.marks,
      questionText: question.questionText,
      sourceDocumentId: question.sourceDocumentId,
      sourcePage: question.sourcePage,
      savedAt: new Date().toISOString(),
    };

    await db
      .collection("users")
      .doc(auth.uid)
      .collection("examBookmarks")
      .doc(id)
      .set(record);

    return NextResponse.json({ ok: true, bookmark: record });
  } catch {
    return NextResponse.json({ error: "Could not save question." }, { status: 500 });
  }
}
