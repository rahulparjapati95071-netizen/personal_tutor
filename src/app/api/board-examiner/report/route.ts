import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getFirebaseAdminApp } from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/security/rate-limit";

const reportSchema = z.object({
  uid: z.string().min(2).max(128),
  evaluationId: z.string().min(3).max(120),
  rubricVersion: z.string().min(2).max(80),
  questionText: z.string().min(3).max(2000),
  reason: z.string().min(4).max(1000),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = reportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid report details." }, { status: 400 });
    }

    const rate = checkRateLimit({
      key: `report-eval:${parsed.data.uid}`,
      maxRequests: 10,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      return NextResponse.json({ error: "Please wait before submitting another report." }, { status: 429 });
    }

    const app = getFirebaseAdminApp();
    let persisted = false;
    if (app) {
      try {
        const db = getFirestore(app);
        await db.collection("reported_evaluations").add({
          ...parsed.data,
          status: "open",
          createdAt: new Date().toISOString(),
        });
        persisted = true;
      } catch {
        persisted = false;
      }
    }

    return NextResponse.json({
      ok: true,
      persisted,
      message: "Thank you—your evaluation feedback was logged for academic quality review.",
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to submit evaluation report." },
      { status: 500 }
    );
  }
}
