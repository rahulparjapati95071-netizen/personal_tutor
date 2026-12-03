"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Clock,
  Compass,
  FileCheck2,
  FileSearch,
  Gauge,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getChapterById, getSubjectsForClass } from "@/content/curriculum";
import { computeExamReadiness } from "@/lib/analytics/readiness";
import { canSendTeacherMessage, type PlanTier } from "@/lib/ai/usage-manager";
import { listStudentExamAttempts } from "@/lib/exam-intelligence/exam-storage";
import type { ExamPracticeAttemptRecord } from "@/lib/exam-intelligence/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function DashboardContent() {
  const { user, profile } = useAuth();
  const { language } = useLanguage();
  const [examAttempts, setExamAttempts] = useState<ExamPracticeAttemptRecord[]>([]);

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    listStudentExamAttempts(user.uid).then((rows) => {
      if (!cancelled) setExamAttempts(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  if (!profile) return null;

  const classSubjects = getSubjectsForClass(
    profile.preferences.classLevel === "Class 12" ? "Class 10" : profile.preferences.classLevel
  );
  const studentSubjects = classSubjects.filter((s) =>
    profile.preferences.subjects.includes(s.id)
  );
  const displayedSubjects = studentSubjects.length > 0 ? studentSubjects : classSubjects;

  const readiness = computeExamReadiness(profile, examAttempts);
  const planId = (profile.subscription?.planId ?? "free") as PlanTier;
  const aiQuota = canSendTeacherMessage({
    planId,
    usedToday: profile.aiMessagesToday ?? 0,
  });
  const pendingPlanTasks = (profile.studyPlan?.tasks ?? []).filter(
    (t) => !t.completed && t.taskType !== "rest"
  );

  const plannedMinutes = profile.preferences.dailyGoalMinutes || 45;
  const completedMinutes = profile.todayStudyMinutes || 0;
  const remainingMinutes = Math.max(0, plannedMinutes - completedMinutes);
  const goalPct = Math.min(100, Math.round((completedMinutes / plannedMinutes) * 100));

  // Recommend next uncompleted chapter from student's selected subjects
  let recommendedSubject = displayedSubjects[0];
  let recommendedChapter = recommendedSubject?.chapters[0];
  for (const subj of displayedSubjects) {
    const nextUnfinished = subj.chapters.find(
      (ch) => profile.chapterProgress?.[ch.id]?.status !== "completed"
    );
    if (nextUnfinished) {
      recommendedSubject = subj;
      recommendedChapter = nextUnfinished;
      break;
    }
  }

  const lastStudiedEntry = profile.lastStudied
    ? getChapterById(profile.lastStudied.chapterId)
    : null;

  return (
    <div className="space-y-6">
        {/* Welcome Card */}
        <section className="rounded-[var(--radius-xl)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-xs)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <Badge variant="primary">
                  {profile.preferences.board} • {profile.preferences.classLevel}
                </Badge>
                <Badge variant="default">
                  Session {profile.preferences.academicSession || "2026-27"}
                </Badge>
                <Badge variant="default">
                  <CalendarClock className="h-3 w-3" aria-hidden="true" />
                  <span>{readiness.boardCountdown.label}</span>
                </Badge>
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                {profile.name ? `Welcome back, ${profile.name}!` : "Welcome back!"}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Learn → Practise → Evaluate → Revise: consistent clarity beats cramming.
              </p>
            </div>
            {recommendedSubject && recommendedChapter && (
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/ncert-intelligence"
                  className={buttonVariants({ variant: "outline", size: "md" })}
                >
                  <BookOpen className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>NCERT Intelligence</span>
                </Link>
                <Link
                  href={`/subjects/${recommendedSubject.id}/${recommendedChapter.id}`}
                  className={buttonVariants({ variant: "primary", size: "md" })}
                >
                  <span>Open Recommended Lesson</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Evidence-Based Exam Readiness + Subscription & Study Queue */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Gauge className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                  <span>Exam Readiness Score</span>
                </CardTitle>
                <Badge variant={readiness.score !== null && readiness.score >= 70 ? "success" : "primary"}>
                  {readiness.score !== null ? `${readiness.score}/100 • ${readiness.statusLabel}` : readiness.statusLabel}
                </Badge>
              </div>
              <CardDescription className="text-xs">{readiness.methodology}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <p className="text-[11px] text-[var(--text-muted)]">Syllabus Coverage</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {readiness.breakdown.syllabusCoveragePct}%
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <p className="text-[11px] text-[var(--text-muted)]">Test Accuracy</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {readiness.breakdown.testAccuracyPct !== null
                      ? `${readiness.breakdown.testAccuracyPct}%`
                      : "No tests yet"}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <p className="text-[11px] text-[var(--text-muted)]">Plan / Revision</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {readiness.breakdown.revisionCompletionPct}%
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                  <p className="text-[11px] text-[var(--text-muted)]">Consistency</p>
                  <p className="text-lg font-bold text-[var(--text-primary)]">
                    {readiness.breakdown.consistencyPct}%
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
                  <p className="font-semibold text-[var(--color-success)]">Strong Chapters</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    {readiness.strongChapters.length > 0
                      ? readiness.strongChapters.join(", ")
                      : "Complete your first chapter to track strengths."}
                  </p>
                </div>
                <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
                  <p className="font-semibold text-[var(--color-warning)]">Needs Revision</p>
                  <p className="mt-1 text-[var(--text-secondary)]">
                    {readiness.weakChapters.length > 0
                      ? readiness.weakChapters.join(", ")
                      : "No recurring weak topics flagged yet."}
                  </p>
                </div>
              </div>

              <p className="text-[11px] text-[var(--text-muted)]">
                {readiness.disclaimer} Updated:{" "}
                {readiness.dataFreshness.slice(0, 10)}.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Plan &amp; Study Queue</span>
              </CardTitle>
              <CardDescription className="text-xs capitalize">
                Current tier: <strong>{planId}</strong>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="rounded-[var(--radius-md)] bg-[var(--bg-subtle)] p-3">
                <p className="text-[var(--text-muted)]">Remaining AI Tutor messages today</p>
                <p className="mt-0.5 text-lg font-bold text-[var(--text-primary)]">
                  {aiQuota.remaining} / {aiQuota.limit}
                </p>
              </div>
              <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] p-3">
                <p className="font-semibold text-[var(--text-primary)]">
                  Pending Study Tasks: {pendingPlanTasks.length}
                </p>
                <p className="mt-0.5 text-[var(--text-secondary)]">
                  {pendingPlanTasks[0]
                    ? `Next: ${pendingPlanTasks[0].title}`
                    : "Generate a realistic weekly timetable in Study Planner."}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link href="/planner" className={buttonVariants({ variant: "outline", size: "sm" })}>
                  Study Planner
                </Link>
                <Link href="/billing" className={buttonVariants({ variant: "ghost", size: "sm" })}>
                  Manage Plan
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Continue Learning + Today's Study Goal */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Continue Learning</span>
              </CardTitle>
              <CardDescription>Pick up right where you left off.</CardDescription>
            </CardHeader>
            <CardContent>
              {profile.lastStudied && lastStudiedEntry ? (
                <div className="space-y-4">
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      {lastStudiedEntry.subject.title[language]} • {lastStudiedEntry.subject.classLevel}
                    </p>
                    <p className="mt-1 text-base font-semibold text-[var(--text-primary)] font-hindi-safe">
                      {lastStudiedEntry.chapter.title[language]}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Last section: {profile.lastStudied.lastPosition}
                    </p>
                  </div>
                  <Link
                    href={`/subjects/${lastStudiedEntry.subject.id}/${lastStudiedEntry.chapter.id}`}
                    className={buttonVariants({ variant: "primary", size: "sm" })}
                  >
                    Continue Chapter
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] bg-[var(--bg-main)] p-4 text-sm text-[var(--text-secondary)]">
                    You haven&apos;t opened a chapter yet. Choose any subject below to start your first guided lesson.
                  </div>
                  <Link
                    href="/subjects"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Browse {profile.preferences.classLevel} Subjects
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Today&apos;s Study Goal</span>
              </CardTitle>
              <CardDescription>
                Planned: {plannedMinutes} mins • Completed: {completedMinutes} mins • Remaining:{" "}
                {remainingMinutes} mins
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                role="progressbar"
                aria-valuenow={goalPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily study goal completion"
                className="h-3 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
              >
                <div
                  className="h-full rounded-full bg-[var(--color-success)] transition-all duration-300"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span>{goalPct}% of daily goal</span>
                <Link href="/settings" className="font-medium text-[var(--color-primary)] hover:underline">
                  Adjust goal
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <section aria-label="Quick actions" className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Link
            href="/exam-intelligence"
            className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--color-primary)]/30 bg-[var(--color-primary-soft)] p-4 text-sm font-semibold text-[var(--color-primary)] transition-transform hover:-translate-y-0.5"
          >
            <FileSearch className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>PYQs &amp; Predictor</span>
          </Link>
          <Link
            href="/teacher"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-sm font-semibold text-[var(--text-primary)] transition-transform hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40"
          >
            Ask AI Teacher
          </Link>
          <Link
            href="/practice"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-sm font-semibold text-[var(--text-primary)] transition-transform hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40"
          >
            Practice Questions
          </Link>
          <Link
            href="/tests"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-sm font-semibold text-[var(--text-primary)] transition-transform hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40"
          >
            Take a Test
          </Link>
          <Link
            href="/subjects"
            className="rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 text-sm font-semibold text-[var(--text-primary)] transition-transform hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40"
          >
            Revise a Chapter
          </Link>
        </section>

        {/* My Subjects (Real Firestore Progress) */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">My Subjects</h3>
            <Link
              href="/subjects"
              className="text-sm font-medium text-[var(--color-primary)] hover:underline"
            >
              View all classes &amp; subjects
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {displayedSubjects.map((subj) => {
              const total = subj.chapters.length;
              const completed = subj.chapters.filter(
                (ch) => profile.chapterProgress?.[ch.id]?.status === "completed"
              ).length;
              const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

              return (
                <Link
                  key={`${subj.classLevel}-${subj.id}`}
                  href={`/subjects/${subj.id}`}
                  className="group rounded-[var(--radius-lg)] border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)]/40 hover:shadow-[var(--shadow-sm)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-[var(--text-primary)] font-hindi-safe">
                      {subj.title[language]}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-primary)]">
                      {pct}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    {completed} of {total} chapters completed
                  </p>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--color-primary)] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Recommended Next Step + Recent Activity */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Compass className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Recommended Next Step</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendedSubject && recommendedChapter ? (
                <div className="space-y-3">
                  <p className="text-sm text-[var(--text-secondary)]">
                    Based on your {profile.preferences.classLevel} preferences, a strong next chapter is:
                  </p>
                  <div className="rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] p-4">
                    <p className="text-xs font-medium text-[var(--color-primary)]">
                      {recommendedSubject.title[language]}
                    </p>
                    <p className="mt-1 text-base font-semibold font-hindi-safe">
                      {recommendedChapter.title[language]}
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)] font-hindi-safe">
                      {recommendedChapter.introduction[language]}
                    </p>
                  </div>
                  <Link
                    href={`/subjects/${recommendedSubject.id}/${recommendedChapter.id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    <Sparkles className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                    <span>Start Chapter</span>
                  </Link>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck2 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
                <span>Recent Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {profile.recentActivity && profile.recentActivity.length > 0 ? (
                <ul className="space-y-2.5">
                  {profile.recentActivity.slice(0, 5).map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm"
                    >
                      <span className="truncate text-[var(--text-primary)]">{item.title}</span>
                      <span className="shrink-0 text-[11px] text-[var(--text-muted)]">
                        {item.timestamp.slice(0, 10)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-[var(--text-secondary)]">
                  Your completed chapters and study sessions will appear here automatically.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell title="Dashboard">
      <DashboardContent />
    </AppShell>
  );
}
