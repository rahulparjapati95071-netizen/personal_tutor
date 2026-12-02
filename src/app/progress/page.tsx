"use client";

import React from "react";
import Link from "next/link";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, LineChart as LineChartIcon, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { getSubjectsForClass } from "@/content/curriculum";
import { getNextBestRecommendation } from "@/lib/ai/recommendation-engine";
import { deleteWeaknessRecord } from "@/lib/database/student-service";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function ProgressContent() {
  const { user, profile, refreshProfile } = useAuth();
  const { language } = useLanguage();

  if (!profile || !user) return null;

  const subjects = getSubjectsForClass(profile.preferences.classLevel);
  const subjectChartData = subjects.map((subj) => {
    const total = subj.chapters.length;
    const completed = subj.chapters.filter(
      (ch) => profile.chapterProgress?.[ch.id]?.status === "completed"
    ).length;
    const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
    return {
      subject: subj.title[language],
      completion: pct,
      completed,
      total,
    };
  });

  const attempts = [...(profile.quizAttempts ?? [])].reverse();
  const accuracyChartData = attempts.map((a, idx) => ({
    label: `#${idx + 1}`,
    accuracy: a.accuracyPct,
    title: a.chapterTitle,
  }));

  const weaknesses = profile.weaknesses ?? [];
  const recommendation = getNextBestRecommendation(profile, weaknesses);

  const totalChapters = subjects.reduce((acc, s) => acc + s.chapters.length, 0);
  const totalCompleted = subjects.reduce(
    (acc, s) =>
      acc +
      s.chapters.filter((ch) => profile.chapterProgress?.[ch.id]?.status === "completed")
        .length,
    0
  );
  const overallPct =
    totalChapters > 0 ? Math.round((totalCompleted / totalChapters) * 100) : 0;

  const avgQuizAccuracy =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + a.accuracyPct, 0) / attempts.length
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Top Actual Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Overall Chapter Completion</CardDescription>
            <CardTitle className="text-3xl">{overallPct}%</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-muted)]">
            {totalCompleted} of {totalChapters} chapters completed ({profile.preferences.classLevel})
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Quiz &amp; Test Accuracy</CardDescription>
            <CardTitle className="text-3xl">
              {avgQuizAccuracy !== null ? `${avgQuizAccuracy}%` : "No attempts yet"}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-muted)]">
            {attempts.length > 0
              ? `Calculated from ${attempts.length} actual quiz/test attempts`
              : "Take a practice quiz to measure actual accuracy"}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Topics Under Review</CardDescription>
            <CardTitle className="text-3xl">{weaknesses.length}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-[var(--text-muted)]">
            Tracked honestly from missed questions (editable below)
          </CardContent>
        </Card>
      </div>

      {/* Next Best Activity */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-base">Recommended Next Activity</CardTitle>
            <Badge variant="primary">
              {recommendation.source === "actual_performance"
                ? "From Your Quiz Performance"
                : "From Curriculum Sequence"}
            </Badge>
          </div>
          <CardDescription>{recommendation.reason}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link
            href={recommendation.href}
            className={buttonVariants({ variant: "primary", size: "sm" })}
          >
            <span>{recommendation.title}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subject-Wise Completion (%)</CardTitle>
            <CardDescription>Actual completed chapters in {profile.preferences.classLevel}</CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                <XAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="completion" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <LineChartIcon className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              <span>Quiz &amp; Test Accuracy Trend</span>
            </CardTitle>
            <CardDescription>
              Real scores from your completed attempts (no estimated projections)
            </CardDescription>
          </CardHeader>
          <CardContent className="h-64">
            {accuracyChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={accuracyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-default)" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-[var(--radius-md)] border border-dashed border-[var(--border-strong)] text-sm text-[var(--text-muted)]">
                Complete a practice quiz or test to view your actual accuracy trend.
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Personal Learning Memory: Topic Weaknesses */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Personal Learning Memory &amp; Weak Topics</CardTitle>
          <CardDescription>
            We separate confirmed gaps from early slips—and you can delete any entry anytime.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {weaknesses.length > 0 ? (
            <div className="space-y-2.5">
              {weaknesses.map((w) => (
                <div
                  key={w.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-main)] px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{w.topic}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      Missed {w.incorrectCount} of {w.totalAttempts} attempts •{" "}
                      {w.confidence === "confirmed_weakness"
                        ? "Confirmed revision priority"
                        : w.confidence === "possible_weakness"
                          ? "Possible slip — worth one quick check"
                          : "Insufficient data"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/practice?chapter=${encodeURIComponent(w.chapterId)}`}
                      className={buttonVariants({ variant: "outline", size: "sm" })}
                    >
                      Practice
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remove ${w.topic} from memory`}
                      onClick={async () => {
                        await deleteWeaknessRecord(user.uid, w.id);
                        await refreshProfile();
                      }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-default)] text-[var(--text-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              No topics flagged yet. As you answer practice questions, any repeated mistakes will appear here with gentle revision links.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProgressPage() {
  return (
    <AppShell title="Progress Analytics">
      <ProgressContent />
    </AppShell>
  );
}
