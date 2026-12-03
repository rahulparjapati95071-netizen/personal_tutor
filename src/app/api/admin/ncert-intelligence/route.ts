import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getFirebaseAdminApp, verifyAdminRequest } from "@/lib/firebase/admin";
import { isOfficialCbseUrl } from "@/lib/exam-intelligence/security";
import { getDataQualityMonitoringSummary } from "@/services/exam-intelligence";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, setupRequired: Boolean(auth.setupRequired) },
      { status: auth.status }
    );
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return NextResponse.json({ error: "Admin SDK unavailable", setupRequired: true }, { status: 503 });
  }

  const db = getFirestore(app);
  const [reportsSnap, customDocsSnap, modelConfigSnap] = await Promise.all([
    db.collection("ncert_mapping_reports").orderBy("createdAt", "desc").limit(50).get(),
    db.collection("ncert_documents").orderBy("lastUpdated", "desc").limit(50).get(),
    db.collection("system_settings").doc("ncert_ml_model").get(),
  ]);

  const summary = getDataQualityMonitoringSummary();

  return NextResponse.json({
    ...summary,
    mappingReports: reportsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    customDocuments: customDocsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    activeModelOverride: modelConfigSnap.exists ? modelConfigSnap.data() : null,
  });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("review_mapping_report"),
    reportId: z.string().min(2).max(120),
    decision: z.enum(["approved_removal", "rejected_report"]),
  }),
  z.object({
    action: z.literal("set_active_model"),
    modelId: z.enum([
      "frequency_baseline",
      "recency_logreg",
      "gb_stump_ensemble",
      "pytorch_neural_ranker",
    ]),
  }),
  z.object({
    action: z.literal("add_authorised_source"),
    classLevel: z.enum(["Class 10", "Class 12"]),
    subjectId: z.string().min(2).max(60),
    chapterNumber: z.number().int().min(1).max(30),
    chapterName: z.string().min(2).max(200),
    medium: z.enum(["English", "Hindi"]),
    officialSourceUrl: z.string().url().max(400),
    licenseNote: z.string().min(3).max(300),
  }),
]);

export async function POST(request: Request) {
  const auth = await verifyAdminRequest(request.headers.get("authorization"));
  if (!auth.ok) {
    return NextResponse.json(
      { error: auth.error, setupRequired: Boolean(auth.setupRequired) },
      { status: auth.status }
    );
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return NextResponse.json({ error: "Admin SDK unavailable", setupRequired: true }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid admin action payload." }, { status: 400 });
    }

    const db = getFirestore(app);
    const data = parsed.data;

    if (data.action === "review_mapping_report") {
      await db.collection("ncert_mapping_reports").doc(data.reportId).update({
        status: data.decision,
        reviewedBy: auth.email,
        reviewedAt: new Date().toISOString(),
      });
    } else if (data.action === "set_active_model") {
      await db.collection("system_settings").doc("ncert_ml_model").set({
        activeModelId: data.modelId,
        updatedBy: auth.email,
        updatedAt: new Date().toISOString(),
      });
    } else if (data.action === "add_authorised_source") {
      const urlCheck = isOfficialCbseUrl(data.officialSourceUrl);
      if (!urlCheck.valid) {
        return NextResponse.json(
          { error: urlCheck.reason || "Source URL must be an official CBSE/NCERT HTTPS URL." },
          { status: 400 }
        );
      }
      const docId = `ncert-src-${Date.now()}`;
      await db.collection("ncert_documents").doc(docId).set({
        documentId: docId,
        ...data,
        academicSession: "2026-27",
        permissionStatus: "official_external_link",
        processingStatus: "metadata_only",
        verificationStatus: "verified",
        addedBy: auth.email,
        lastUpdated: new Date().toISOString(),
      });
    }

    await db.collection("admin_audit_logs").add({
      actorEmail: auth.email,
      action: `ncert_admin_${data.action}`,
      targetId: "reportId" in data ? data.reportId : "modelId" in data ? data.modelId : data.subjectId,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Admin action failed." }, { status: 500 });
  }
}
