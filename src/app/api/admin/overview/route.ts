import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getFirebaseAdminApp, verifyAdminRequest } from "@/lib/firebase/admin";
import { cbseLaunchPlans, pricingPlans } from "@/config/pricing";
import { CURRICULUM_VERSION, curriculumCatalog } from "@/content/curriculum";
import { getAllIndexedResources, getAllQuestions } from "@/lib/exam-intelligence/question-store";

export async function GET(request: Request) {
  const authCheck = await verifyAdminRequest(request.headers.get("authorization"));
  if (!authCheck.ok) {
    return NextResponse.json(
      { error: authCheck.error, setupRequired: Boolean(authCheck.setupRequired) },
      { status: authCheck.status }
    );
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return NextResponse.json({ error: "Admin SDK unavailable", setupRequired: true }, { status: 503 });
  }

  const db = getFirestore(app);
  const [usersSnap, ticketsSnap, logsSnap, planSettingsSnap, paymentsSnap, aiLogsSnap, reportsSnap] =
    await Promise.all([
      db.collection("users").limit(100).get(),
      db.collection("support_tickets").orderBy("createdAt", "desc").limit(50).get(),
      db.collection("admin_audit_logs").orderBy("createdAt", "desc").limit(30).get(),
      db.collection("system_settings").doc("plans").get(),
      db.collection("payments").orderBy("verifiedAt", "desc").limit(100).get(),
      db.collection("ai_request_logs").orderBy("createdAt", "desc").limit(200).get(),
      db.collection("reported_evaluations").orderBy("createdAt", "desc").limit(50).get(),
    ]);

  const students = usersSnap.docs.map((d) => {
    const data = d.data();
    return {
      uid: d.id,
      name: data.name || "Student",
      email: data.email || "",
      classLevel: data.preferences?.classLevel || "Class 10",
      planId: data.subscription?.planId || "free",
      aiMessagesToday: data.aiMessagesToday || 0,
      quizAttemptsCount: Array.isArray(data.quizAttempts) ? data.quizAttempts.length : 0,
    };
  });

  const activePaidSubscriptions = students.filter((s) => s.planId !== "free").length;
  const freeUsers = students.length - activePaidSubscriptions;
  const totalQuizAttempts = students.reduce((acc, s) => acc + s.quizAttemptsCount, 0);
  const totalAiToday = students.reduce((acc, s) => acc + s.aiMessagesToday, 0);

  const payments = paymentsSnap.docs.map((d) => d.data());
  const totalRevenueInr = Math.round(
    payments
      .filter((p) => p.status === "captured")
      .reduce((sum, p) => sum + Number(p.amountPaise || 0), 0) / 100
  );
  const failedPayments = payments.filter((p) => p.status === "failed").length;

  const aiLogs = aiLogsSnap.docs.map((d) => d.data());
  const estimatedAiCostInr = Number(
    aiLogs.reduce((sum, l) => sum + Number(l.estimatedCostInr || 0), 0).toFixed(2)
  );

  const allExamQs = getAllQuestions();
  const allExamRes = getAllIndexedResources();

  return NextResponse.json({
    metrics: {
      registeredStudents: students.length,
      freeUsers,
      activePaidSubscriptions,
      totalRevenueInr,
      failedPayments,
      aiMessagesToday: totalAiToday,
      estimatedAiCostInr,
      aiRequestsLogged: aiLogs.length,
      totalQuizAttempts,
      openTickets: ticketsSnap.docs.filter((d) => d.data().status === "open").length,
    },
    students,
    tickets: ticketsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    reportedEvaluations: reportsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    auditLogs: logsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    curriculum: {
      academicYear: CURRICULUM_VERSION.academicYear,
      subjectsCount: curriculumCatalog.length,
      chaptersCount: curriculumCatalog.reduce((acc, s) => acc + s.chapters.length, 0),
    },
    questionBank: {
      totalResources: allExamRes.length,
      totalQuestions: allExamQs.length,
      flaggedForReview: allExamQs.filter((q) => q.needsManualReview).length,
    },
    planConfig: planSettingsSnap.exists
      ? planSettingsSnap.data()
      : { plans: pricingPlans, launchPlans: cbseLaunchPlans },
  });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("resolve_ticket"),
    ticketId: z.string().min(2),
  }),
  z.object({
    action: z.literal("resolve_reported_evaluation"),
    reportId: z.string().min(2),
  }),
  z.object({
    action: z.literal("update_plan_limit"),
    planId: z.enum([
      "free",
      "student_plus",
      "board_exam_pass",
      "annual_student",
      "basic",
      "pro",
      "premium",
    ]),
    monthlyInr: z.number().min(0).max(9999),
    dailyMessages: z.number().int().min(1).max(2000),
  }),
]);

export async function POST(request: Request) {
  const authCheck = await verifyAdminRequest(request.headers.get("authorization"));
  if (!authCheck.ok) {
    return NextResponse.json(
      { error: authCheck.error, setupRequired: Boolean(authCheck.setupRequired) },
      { status: authCheck.status }
    );
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return NextResponse.json({ error: "Admin SDK unavailable" }, { status: 503 });
  }

  const body = await request.json();
  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid admin action payload." }, { status: 400 });
  }

  const db = getFirestore(app);
  const now = new Date().toISOString();

  if (parsed.data.action === "resolve_ticket") {
    await db.collection("support_tickets").doc(parsed.data.ticketId).update({
      status: "resolved",
      resolvedBy: authCheck.email,
      resolvedAt: now,
    });
    await db.collection("admin_audit_logs").add({
      actorUid: authCheck.uid,
      actorEmail: authCheck.email,
      action: "resolve_ticket",
      targetId: parsed.data.ticketId,
      createdAt: now,
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "resolve_reported_evaluation") {
    await db.collection("reported_evaluations").doc(parsed.data.reportId).update({
      status: "reviewed",
      reviewedBy: authCheck.email,
      reviewedAt: now,
    });
    await db.collection("admin_audit_logs").add({
      actorUid: authCheck.uid,
      actorEmail: authCheck.email,
      action: "resolve_reported_evaluation",
      targetId: parsed.data.reportId,
      createdAt: now,
    });
    return NextResponse.json({ ok: true });
  }

  if (parsed.data.action === "update_plan_limit") {
    await db
      .collection("system_settings")
      .doc("plans")
      .set(
        {
          overrides: {
            [parsed.data.planId]: {
              monthlyInr: parsed.data.monthlyInr,
              dailyMessages: parsed.data.dailyMessages,
              updatedAt: now,
            },
          },
        },
        { merge: true }
      );
    await db.collection("admin_audit_logs").add({
      actorUid: authCheck.uid,
      actorEmail: authCheck.email,
      action: "update_plan_limit",
      targetId: parsed.data.planId,
      details: parsed.data,
      createdAt: now,
    });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
}
