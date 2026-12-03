"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Loader2, ShieldAlert, ShieldCheck } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { NcertAdminPanel } from "@/components/admin/NcertAdminPanel";

interface AdminPayload {
  metrics: {
    registeredStudents: number;
    freeUsers?: number;
    activePaidSubscriptions: number;
    totalRevenueInr?: number;
    failedPayments?: number;
    aiMessagesToday: number;
    estimatedAiCostInr?: number;
    aiRequestsLogged?: number;
    totalQuizAttempts: number;
    openTickets: number;
  };
  students: Array<{
    uid: string;
    name: string;
    email: string;
    classLevel: string;
    planId: string;
    aiMessagesToday: number;
    quizAttemptsCount: number;
  }>;
  tickets: Array<{
    id: string;
    kind: string;
    subject: string;
    details: string;
    status: string;
    userEmail?: string;
    createdAt?: string;
  }>;
  reportedEvaluations?: Array<{
    id: string;
    evaluationId?: string;
    questionText?: string;
    reason?: string;
    status?: string;
    createdAt?: string;
  }>;
  auditLogs: Array<{
    id: string;
    actorEmail?: string;
    action?: string;
    targetId?: string;
    createdAt?: string;
  }>;
  curriculum: {
    academicYear: string;
    subjectsCount: number;
    chaptersCount: number;
  };
  questionBank?: {
    totalResources: number;
    totalQuestions: number;
    flaggedForReview: number;
  };
}

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [data, setData] = useState<AdminPayload | null>(null);

  const [planId, setPlanId] = useState<
    "free" | "student_plus" | "board_exam_pass" | "annual_student" | "basic" | "pro" | "premium"
  >("board_exam_pass");
  const [monthlyInr, setMonthlyInr] = useState(299);
  const [dailyMessages, setDailyMessages] = useState(180);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const refreshOverview = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const token = await user.getIdToken();
      const res = await fetch("/api/admin/overview", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (!res.ok) {
        setSetupRequired(Boolean(json.setupRequired));
        setErrorMsg(json.error || "Unauthorized.");
        setData(null);
        return;
      }
      setData(json as AdminPayload);
    } catch {
      setErrorMsg("Unable to connect to Admin API.");
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      Promise.resolve().then(() => setLoading(false));
      return;
    }

    let cancelled = false;
    user
      .getIdToken()
      .then((token) =>
        fetch("/api/admin/overview", {
          headers: { Authorization: `Bearer ${token}` },
        })
      )
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setSetupRequired(Boolean(json.setupRequired));
          setErrorMsg(json.error || "Unauthorized.");
          setData(null);
        } else {
          setData(json as AdminPayload);
        }
      })
      .catch(() => {
        if (!cancelled) setErrorMsg("Unable to connect to Admin API.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user]);

  async function handleResolveTicket(ticketId: string) {
    if (!user) return;
    const token = await user.getIdToken();
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: "resolve_ticket", ticketId }),
    });
    if (res.ok) {
      setActionMsg("Ticket marked as resolved and logged in audit history.");
      refreshOverview();
    }
  }

  async function handleSavePlanOverride(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const token = await user.getIdToken();
    const res = await fetch("/api/admin/overview", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: "update_plan_limit",
        planId,
        monthlyInr,
        dailyMessages,
      }),
    });
    if (res.ok) {
      setActionMsg(`Saved ${planId.toUpperCase()} limits & logged to admin_audit_logs.`);
      refreshOverview();
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)]">
      <header className="border-b border-[var(--border-default)] bg-[var(--bg-surface)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/">
              <BrandLogo />
            </Link>
            <Badge variant="primary">Admin Control Panel</Badge>
          </div>
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Student Workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
        {loading || authLoading ? (
          <div className="flex items-center gap-2 text-sm text-[var(--text-muted)]">
            <Loader2 className="h-5 w-5 animate-spin text-[var(--color-primary)]" />
            <span>Verifying server-side admin authorization...</span>
          </div>
        ) : !user ? (
          <Card className="max-w-lg">
            <CardHeader>
              <CardTitle>Admin Sign-In Required</CardTitle>
              <CardDescription>
                Admin access is strictly separated and verified server-side. Sign in with an authorized administrator account first.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/login" className={buttonVariants({ variant: "primary", size: "md" })}>
                Go to Login
              </Link>
            </CardContent>
          </Card>
        ) : setupRequired ? (
          <Card className="max-w-2xl border-[var(--color-warning)]/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-[var(--color-warning)]" />
                <span>Admin Security Setup Required</span>
              </CardTitle>
              <CardDescription>
                Server-side Admin RBAC never trusts frontend-only checks. Add your Firebase Admin Service Account credentials to unlock the Admin Panel securely.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-[var(--text-secondary)]">
              <ol className="list-decimal space-y-1.5 pl-5">
                <li>
                  In Firebase Console → <strong>Project Settings → Service accounts</strong>, click{" "}
                  <strong>Generate new private key</strong>.
                </li>
                <li>
                  Add <code>FIREBASE_PROJECT_ID</code>, <code>FIREBASE_CLIENT_EMAIL</code>, and{" "}
                  <code>FIREBASE_PRIVATE_KEY</code> into <code>.env.local</code>.
                </li>
                <li>
                  Set <code>role: &quot;admin&quot;</code> on your admin user document in Firestore (or custom claim) and restart the server.
                </li>
              </ol>
            </CardContent>
          </Card>
        ) : errorMsg || !data ? (
          <Card className="max-w-lg border-[var(--color-error)]/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[var(--color-error)]">
                <AlertCircle className="h-5 w-5" />
                <span>Access Denied</span>
              </CardTitle>
              <CardDescription>{errorMsg || "You do not have admin permissions."}</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          <>
            {actionMsg && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3.5 text-sm"
              >
                <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                <span>{actionMsg}</span>
              </div>
            )}

            {/* Metrics */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Registered Students", val: data.metrics.registeredStudents },
                { label: "Free Users", val: data.metrics.freeUsers ?? 0 },
                { label: "Paid Users", val: data.metrics.activePaidSubscriptions },
                { label: "Revenue (₹)", val: `₹${data.metrics.totalRevenueInr ?? 0}` },
                { label: "Failed Payments", val: data.metrics.failedPayments ?? 0 },
                { label: "AI Messages Today", val: data.metrics.aiMessagesToday },
                { label: "AI Cost Est. (₹)", val: `₹${data.metrics.estimatedAiCostInr ?? 0}` },
                { label: "Open Tickets / Flags", val: data.metrics.openTickets },
              ].map((m) => (
                <Card key={m.label}>
                  <CardHeader className="pb-2">
                    <CardDescription>{m.label}</CardDescription>
                    <CardTitle className="text-2xl">{m.val}</CardTitle>
                  </CardHeader>
                </Card>
              ))}
            </div>

            {/* Plan Config + Curriculum Version */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Configure Plan Limits &amp; Pricing</CardTitle>
                  <CardDescription>
                    Overrides saved in Firestore <code>system_settings/plans</code> with audit log.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSavePlanOverride} className="space-y-3">
                    <div className="grid grid-cols-3 gap-3">
                      <select
                        value={planId}
                        onChange={(e) =>
                          setPlanId(e.target.value as "free" | "basic" | "pro" | "premium")
                        }
                        aria-label="Plan tier"
                        className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-2 text-sm"
                      >
                        <option value="free">Free (₹0)</option>
                        <option value="student_plus">Student Plus (₹99)</option>
                        <option value="board_exam_pass">Board Exam Pass (₹299)</option>
                        <option value="annual_student">Annual Student (₹699)</option>
                        <option value="basic">Legacy Basic</option>
                        <option value="pro">Legacy Pro</option>
                        <option value="premium">Legacy Premium</option>
                      </select>
                      <input
                        type="number"
                        value={monthlyInr}
                        onChange={(e) => setMonthlyInr(Number(e.target.value))}
                        aria-label="Monthly price INR"
                        className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                      />
                      <input
                        type="number"
                        value={dailyMessages}
                        onChange={(e) => setDailyMessages(Number(e.target.value))}
                        aria-label="Daily message limit"
                        className="h-10 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                      />
                    </div>
                    <Button type="submit" size="sm">
                      Save Plan Override
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <ShieldCheck className="h-4 w-4 text-[var(--color-success)]" />
                    <span>Curriculum &amp; System Status</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-[var(--text-secondary)] space-y-1.5">
                  <p>
                    Active Curriculum Version: <strong>{data.curriculum.academicYear}</strong>
                  </p>
                  <p>
                    Configured Subjects: <strong>{data.curriculum.subjectsCount}</strong> • Chapters:{" "}
                    <strong>{data.curriculum.chaptersCount}</strong>
                  </p>
                  {data.questionBank && (
                    <p>
                      CBSE PYQ Bank: <strong>{data.questionBank.totalQuestions}</strong> extracted Qs
                      across <strong>{data.questionBank.totalResources}</strong> official docs (
                      {data.questionBank.flaggedForReview} flagged for OCR review)
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* NCERT Intelligence Data Quality & ML Governance */}
            <NcertAdminPanel />

            {/* Support & Flagged AI Responses */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Support Requests &amp; Flagged AI Responses
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {data.tickets.length > 0 ? (
                  data.tickets.map((t) => (
                    <div
                      key={t.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4"
                    >
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <Badge variant={t.status === "open" ? "warning" : "success"}>
                            {t.status}
                          </Badge>
                          <span className="text-xs font-medium text-[var(--text-muted)]">
                            {t.kind} • {t.userEmail}
                          </span>
                        </div>
                        <p className="text-sm font-semibold">{t.subject}</p>
                        <p className="text-xs text-[var(--text-secondary)] line-clamp-2">
                          {t.details}
                        </p>
                      </div>
                      {t.status === "open" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolveTicket(t.id)}
                        >
                          Mark Resolved
                        </Button>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[var(--text-muted)]">No support tickets or flagged responses.</p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </main>
    </div>
  );
}
