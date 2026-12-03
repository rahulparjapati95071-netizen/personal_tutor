"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Clock, Flame, RotateCw } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { listMistakeEntries } from "@/lib/learning/mistake-book";
import {
  buildRevisionTasksFromSources,
  computeNextRevisionSchedule,
  listRevisionTasks,
  saveRevisionTask,
  summarizeRevisionQueue,
  type RevisionTaskRecord,
} from "@/lib/learning/revision-engine";

function RevisionContent() {
  const { user, profile } = useAuth();
  const [tasks, setTasks] = useState<RevisionTaskRecord[]>([]);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [studentRecall, setStudentRecall] = useState("");
  const [showExpected, setShowExpected] = useState(false);

  useEffect(() => {
    if (!user?.uid || !profile) return;
    let cancelled = false;
    Promise.all([listRevisionTasks(user.uid), listMistakeEntries(user.uid)]).then(
      ([stored, mistakes]) => {
        if (cancelled) return;
        const merged = buildRevisionTasksFromSources({
          existing: stored,
          mistakes,
          weaknesses: profile.weaknesses ?? [],
        });
        setTasks(merged);
      }
    );
    return () => {
      cancelled = true;
    };
  }, [user?.uid, profile]);

  const queue = useMemo(() => summarizeRevisionQueue(tasks), [tasks]);
  const actionable = useMemo(
    () => [...queue.overdue, ...queue.dueToday],
    [queue.overdue, queue.dueToday]
  );
  const activeTask =
    actionable.find((t) => t.id === activeTaskId) || actionable[0] || null;

  const chapterStats = useMemo(() => {
    const map = new Map<string, { due: number; total: number }>();
    const dueIds = new Set(actionable.map((t) => t.id));
    for (const t of tasks) {
      const cur = map.get(t.chapter) || { due: 0, total: 0 };
      cur.total += 1;
      if (dueIds.has(t.id)) cur.due += 1;
      map.set(t.chapter, cur);
    }
    return Array.from(map.entries()).map(([chapter, s]) => ({ chapter, ...s }));
  }, [tasks, actionable]);

  if (!user || !profile) return null;

  async function handleCompleteReview(correct: boolean, confidence: 1 | 2 | 3) {
    if (!user || !activeTask) return;
    const sched = computeNextRevisionSchedule({
      currentIntervalIndex: activeTask.intervalIndex,
      correct,
      confidence,
    });
    const updated: RevisionTaskRecord = {
      ...activeTask,
      intervalIndex: sched.nextIndex,
      intervalDays: sched.nextIntervalDays,
      nextDueAt: sched.nextDueAt,
      lastReviewedAt: new Date().toISOString(),
      reviewCount: activeTask.reviewCount + 1,
      missCount: activeTask.missCount + (correct ? 0 : 1),
      status: correct ? "completed" : "due",
    };
    await saveRevisionTask(user.uid, updated);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    setStudentRecall("");
    setShowExpected(false);
    setActiveTaskId(null);
  }

  return (
    <div className="space-y-6">
      {/* Top Metrics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Overdue Tasks</p>
            <p className="mt-1 text-2xl font-bold text-[var(--color-error)]">
              {queue.overdue.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Due Today</p>
            <p className="mt-1 text-2xl font-bold text-[var(--color-primary)]">
              {queue.dueToday.length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Reviewed Today</p>
            <p className="mt-1 flex items-center gap-1.5 text-2xl font-bold text-[var(--color-success)]">
              <Flame className="h-5 w-5" />
              <span>{queue.completedToday.length}</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Upcoming Scheduled</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {queue.upcoming.length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Active Spaced-Repetition Recall Card */}
      {activeTask ? (
        <Card className="border-[var(--color-primary)]/30">
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary">{activeTask.subject}</Badge>
                <Badge variant="default">{activeTask.chapter}</Badge>
                <Badge variant="warning">Interval: Day {activeTask.intervalDays}</Badge>
              </div>
              <span className="text-xs text-[var(--text-muted)]">
                Reviews completed: {activeTask.reviewCount}
              </span>
            </div>
            <CardTitle className="mt-2 text-lg font-hindi-safe">
              {activeTask.promptQuestion}
            </CardTitle>
            <CardDescription>
              Recall the key formula, definition, or marking points before revealing the answer.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              rows={3}
              value={studentRecall}
              onChange={(e) => setStudentRecall(e.target.value)}
              placeholder="Write your recall attempt here..."
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] p-3 text-sm font-hindi-safe"
            />

            {!showExpected ? (
              <Button onClick={() => setShowExpected(true)}>Reveal Expected Answer</Button>
            ) : (
              <div className="space-y-4">
                <div className="rounded-[var(--radius-md)] border border-[var(--color-success)]/30 bg-[var(--color-success-soft)] p-3.5 text-sm font-hindi-safe">
                  <p className="text-xs font-semibold text-[var(--color-success)]">
                    Expected Answer / Correction
                  </p>
                  <p className="mt-1 whitespace-pre-line">{activeTask.expectedAnswer}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleCompleteReview(false, 1)}
                  >
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Missed (Reset to Day 1)</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCompleteReview(true, 1)}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Correct, Felt Hard (Hold)</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleCompleteReview(true, 3)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Confident (Advance Interval)</span>
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-8 text-center space-y-3">
            <CalendarCheck className="mx-auto h-8 w-8 text-[var(--color-success)]" />
            <p className="text-base font-semibold text-[var(--text-primary)]">
              You are caught up on today&apos;s spaced revision!
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Mistakes saved from AI Board Examiner or quizzes automatically schedule here on an
              adaptive Day 1 → 3 → 7 → 14 → 30 cycle.
            </p>
            <div className="flex justify-center gap-2">
              <Link href="/mistake-book" className={buttonVariants({ variant: "outline", size: "sm" })}>
                Open Mistake Book
              </Link>
              <Link href="/answer-evaluator" className={buttonVariants({ variant: "primary", size: "sm" })}>
                Evaluate an Answer
              </Link>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Queue & Chapter Progress */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Pending Revision Queue ({actionable.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {actionable.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No overdue or due tasks right now.</p>
            ) : (
              actionable.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTaskId(t.id);
                    setShowExpected(false);
                  }}
                  className="w-full rounded-[var(--radius-md)] border border-[var(--border-default)] p-3 text-left text-xs hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--color-primary)]">
                      {t.subject} • {t.chapter}
                    </span>
                    <Badge variant="default">Day {t.intervalDays}</Badge>
                  </div>
                  <p className="mt-1 line-clamp-1 text-[var(--text-primary)]">{t.promptQuestion}</p>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Chapter Revision Progress</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5 text-xs">
            {chapterStats.length === 0 ? (
              <p className="text-[var(--text-muted)]">No revision chapters tracked yet.</p>
            ) : (
              chapterStats.map((c) => {
                const done = c.total - c.due;
                const pct = Math.round((done / Math.max(1, c.total)) * 100);
                return (
                  <div key={c.chapter} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium text-[var(--text-primary)]">{c.chapter}</span>
                      <span className="text-[var(--text-muted)]">
                        {done}/{c.total} up to date ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--color-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function RevisionPage() {
  return (
    <AppShell title="Smart Revision Engine">
      <RevisionContent />
    </AppShell>
  );
}
