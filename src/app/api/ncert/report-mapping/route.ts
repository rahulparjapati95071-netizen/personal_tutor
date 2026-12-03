import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import {
  getFirebaseAdminApp,
  isFirebaseAdminConfigured,
  verifyStudentRequest,
} from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const reportSchema = z.object({
  paragraphId: z.string().min(2).max(160),
  questionId: z.string().min(2).max(200),
  chapterId: z.string().min(2).max(80),
  reason: z.string().min(5).max(500),
});

export async function POST(request: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Server authentication unavailable." },
      { status: 503 }
    );
  }

  const auth = await verifyStudentRequest(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const rate = checkRateLimit({
    key: `ncert-report-map:${auth.uid}`,
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid mapping report." }, { status: 400 });
    }

    const app = getFirebaseAdminApp();
    if (!app) {
      return NextResponse.json({ error: "Admin SDK unavailable." }, { status: 503 });
    }

    const db = getFirestore(app);
    const id = `maprep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const record = {
      id,
      uid: auth.uid,
      ...parsed.data,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    await db.collection("ncert_mapping_reports").doc(id).set(record);

    return NextResponse.json({ ok: true, report: record });
  } catch {
    return NextResponse.json({ error: "Could not submit mapping report." }, { status: 500 });
  }
}
