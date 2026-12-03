"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Plus, RotateCcw, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  computeMistakeAnalytics,
  deleteMistakeEntry,
  listMistakeEntries,
  MISTAKE_ERROR_CATEGORIES,
  saveMistakeEntry,
  updateMistakeStatus,
  type MistakeBookEntry,
  type MistakeErrorCategory,
} from "@/lib/learning/mistake-book";

function MistakeBookContent() {
  const { user } = useAuth();
  const [entries, setEntries] = useState<MistakeBookEntry[]>([]);
  const [catFilter, setCatFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Manual entry state
  const [subject, setSubject] = useState("Mathematics");
  const [chapter, setChapter] = useState("Quadratic Equations");
  const [question, setQuestion] = useState("");
  const [studentAnswer, setStudentAnswer] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");
  const [errorCategory, setErrorCategory] =
    useState<MistakeErrorCategory>("Calculation mistake");

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    listMistakeEntries(user.uid).then((rows) => {
      if (!cancelled) setEntries(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const analytics = useMemo(() => computeMistakeAnalytics(entries), [entries]);
  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (catFilter !== "all" && e.errorCategory !== catFilter) return false;
      if (statusFilter !== "all" && e.revisionStatus !== statusFilter) return false;
      return true;
    });
  }, [entries, catFilter, statusFilter]);

  if (!user) return null;

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!user || !question.trim() || !correctAnswer.trim()) return;
    const next = await saveMistakeEntry(user.uid, {
      subject: subject.trim() || "General",
      chapter: chapter.trim() || "General",
      topic: chapter.trim() || "General",
      question: question.trim(),
      studentAnswer: studentAnswer.trim() || "(Skipped)",
      correctAnswer: correctAnswer.trim(),
      errorCategory,
      recommendedCorrection: "Practice this step pattern again in Smart Revision.",
      revisionStatus: "needs_revision",
      source: "manual",
    });
    setEntries(next);
    setQuestion("");
    setStudentAnswer("");
    setCorrectAnswer("");
  }

  async function handleToggleResolve(m: MistakeBookEntry) {
    if (!user) return;
    const nextStatus = m.revisionStatus === "resolved" ? "needs_revision" : "resolved";
    const next = await updateMistakeStatus(user.uid, m.id, nextStatus);
    setEntries(next);
  }

  async function handleDelete(id: string) {
    if (!user) return;
    const next = await deleteMistakeEntry(user.uid, id);
    setEntries(next);
  }

  return (
    <div className="space-y-6">
      {/* Analytics */}
      <div className="grid gap-4 sm:grid-cols-4">
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Total Logged Mistakes</p>
            <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">
              {analytics.totalMistakes}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Needs Revision</p>
            <p className="mt-1 text-2xl font-bold text-[var(--color-warning)]">
              {analytics.pendingCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-xs text-[var(--text-muted)]">Resolved Mistakes</p>
            <p className="mt-1 text-2xl font-bold text-[var(--color-success)]">
              {analytics.resolvedCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5 flex flex-col justify-between gap-2">
            <p className="text-xs text-[var(--text-muted)]">Top Error Pattern</p>
            <p className="text-sm font-semibold text-[var(--color-primary)]">
              {analytics.topCategories[0]?.category || "None logged yet"}
            </p>
            <Link href="/revision" className={buttonVariants({ variant: "outline", size: "sm" })}>
              Revise in Smart Revision
            </Link>
          </CardContent>
        </Card>
      </div>

      {/* Add Manual Mistake */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Log a New Mistake Manually</CardTitle>
          <CardDescription className="text-xs">
            Mistakes from AI Board Examiner and Mock Tests are also saved here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Subject"
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
            <input
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="Chapter"
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
            <select
              value={errorCategory}
              onChange={(e) => setErrorCategory(e.target.value as MistakeErrorCategory)}
              aria-label="Error category"
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
            >
              {MISTAKE_ERROR_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Question or concept you missed..."
              required
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm sm:col-span-3"
            />
            <input
              type="text"
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              placeholder="Your wrong step / answer"
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
            <input
              type="text"
              value={correctAnswer}
              onChange={(e) => setCorrectAnswer(e.target.value)}
              placeholder="Correct answer / rule"
              required
              className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm sm:col-span-2"
            />
            <div className="sm:col-span-3 flex justify-end">
              <Button type="submit" size="sm">
                <Plus className="h-4 w-4" />
                <span>Add to Mistake Book</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Filters + List */}
      <div className="flex flex-wrap gap-3">
        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          aria-label="Filter by error category"
          className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
        >
          <option value="all">All 9 Error Categories</option>
          {MISTAKE_ERROR_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by revision status"
          className="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="needs_revision">Needs Revision</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-sm text-[var(--text-secondary)]">
            No mistakes logged matching these filters. Errors saved from AI Board Examiner or
            Mock Tests will appear here automatically.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((m) => (
            <Card key={m.id}>
              <CardContent className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge variant="primary">{m.subject}</Badge>
                    <Badge variant="default">{m.chapter}</Badge>
                    <Badge variant="warning">{m.errorCategory}</Badge>
                    {m.repeatCount > 1 && (
                      <Badge variant="error">Repeated {m.repeatCount}×</Badge>
                    )}
                  </div>
                  <Badge variant={m.revisionStatus === "resolved" ? "success" : "default"}>
                    {m.revisionStatus === "resolved" ? "Resolved" : "Needs Revision"}
                  </Badge>
                </div>

                <p className="text-sm font-semibold text-[var(--text-primary)] font-hindi-safe">
                  {m.question}
                </p>
                <div className="grid gap-2 sm:grid-cols-2 text-xs">
                  <p className="rounded-[var(--radius-sm)] bg-[var(--color-error-soft)] p-2">
                    <strong>Your Answer:</strong> {m.studentAnswer}
                  </p>
                  <p className="rounded-[var(--radius-sm)] bg-[var(--color-success-soft)] p-2">
                    <strong>Correct Answer:</strong> {m.correctAnswer}
                  </p>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleToggleResolve(m)}>
                    {m.revisionStatus === "resolved" ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Re-open</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[var(--color-success)]" />
                        <span>Mark Resolved</span>
                      </>
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(m.id)}
                    aria-label="Delete mistake entry"
                  >
                    <Trash2 className="h-4 w-4 text-[var(--color-error)]" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MistakeBookPage() {
  return (
    <AppShell title="Personal Mistake Book">
      <MistakeBookContent />
    </AppShell>
  );
}
