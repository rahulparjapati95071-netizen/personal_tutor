import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import {
  getFirebaseAdminApp,
  isFirebaseAdminConfigured,
  verifyStudentRequest,
} from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const bookmarkSchema = z.object({
  paragraphId: z.string().min(2).max(160),
  chapterId: z.string().min(2).max(80),
  chapterName: z.string().min(1).max(200),
  subjectId: z.string().min(2).max(80),
  classLevel: z.enum(["Class 10", "Class 12"]),
  sectionTitle: z.string().max(240),
  excerpt: z.string().min(2).max(600),
  pageNumber: z.number().int().min(1).max(500),
  language: z.enum(["English", "Hindi"]),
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
    key: `ncert-bookmark:${auth.uid}`,
    maxRequests: 30,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = bookmarkSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid bookmark payload." }, { status: 400 });
    }

    const app = getFirebaseAdminApp();
    if (!app) {
      return NextResponse.json({ error: "Admin SDK unavailable." }, { status: 503 });
    }

    const db = getFirestore(app);
    const id = `nb-${parsed.data.paragraphId}`;
    const record = {
      id,
      ...parsed.data,
      savedAt: new Date().toISOString(),
    };
    await db
      .collection("users")
      .doc(auth.uid)
      .collection("ncertBookmarks")
      .doc(id)
      .set(record);

    return NextResponse.json({ ok: true, bookmark: record });
  } catch {
    return NextResponse.json({ error: "Could not save bookmark." }, { status: 500 });
  }
}
