import { NextResponse } from "next/server";
import { getFirestore } from "firebase-admin/firestore";
import { z } from "zod";
import { getFirebaseAdminApp, verifyAdminRequest } from "@/lib/firebase/admin";
import { pricingPlans } from "@/config/pricing";
import { CURRICULUM_VERSION, curriculumCatalog } from "@/content/curriculum";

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
  const [usersSnap, ticketsSnap, logsSnap, planSettingsSnap] = await Promise.all([
    db.collection("users").limit(100).get(),
    db.collection("support_tickets").orderBy("createdAt", "desc").limit(50).get(),
    db.collection("admin_audit_logs").orderBy("createdAt", "desc").limit(30).get(),
    db.collection("system_settings").doc("plans").get(),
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
  const totalQuizAttempts = students.reduce((acc, s) => acc + s.quizAttemptsCount, 0);
  const totalAiToday = students.reduce((acc, s) => acc + s.aiMessagesToday, 0);

  return NextResponse.json({
    metrics: {
      registeredStudents: students.length,
      activePaidSubscriptions,
      aiMessagesToday: totalAiToday,
      totalQuizAttempts,
      openTickets: ticketsSnap.docs.filter((d) => d.data().status === "open").length,
    },
    students,
    tickets: ticketsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    auditLogs: logsSnap.docs.map((d) => ({ id: d.id, ...d.data() })),
    curriculum: {
      academicYear: CURRICULUM_VERSION.academicYear,
      subjectsCount: curriculumCatalog.length,
      chaptersCount: curriculumCatalog.reduce((acc, s) => acc + s.chapters.length, 0),
    },
    planConfig: planSettingsSnap.exists ? planSettingsSnap.data() : { plans: pricingPlans },
  });
}

const adminActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("resolve_ticket"),
    ticketId: z.string().min(2),
  }),
  z.object({
    action: z.literal("update_plan_limit"),
    planId: z.enum(["free", "basic", "pro", "premium"]),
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
