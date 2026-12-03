"use client";

import React, { useState } from "react";
import { CalendarClock, CheckCircle2, Coffee, Loader2, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/components/providers/auth-provider";
import { saveStudentStudyPlan } from "@/lib/database/student-service";
import {
  generateRealisticStudyPlan,
  rebalanceStudyPlanForMissedTasks,
  type StudyPlanTask,
} from "@/lib/planner/study-planner";
import type { StoredStudyPlan, SubjectId } from "@/types/student";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function PlannerContent() {
  const { user, profile, refreshProfile } = useAuth();

  const [dailyMinutes, setDailyMinutes] = useState<number>(
    profile?.studyPlan?.dailyMinutes ?? profile?.preferences.dailyGoalMinutes ?? 60
  );
  const [examDate, setExamDate] = useState<string>(
    profile?.studyPlan?.examDate ?? "2027-02-15"
  );
  const [preferredSlot, setPreferredSlot] = useState<"morning" | "afternoon" | "evening">(
    profile?.studyPlan?.preferredSlot ?? "evening"
  );
  const [difficultInput, setDifficultInput] = useState<string>(
    (profile?.studyPlan?.difficultTopics ?? ["Chemical Valency", "Quadratic Equations"]).join(", ")
  );
  const [tasks, setTasks] = useState<StudyPlanTask[]>(profile?.studyPlan?.tasks ?? []);

  const [customTitle, setCustomTitle] = useState("");
  const [customDay, setCustomDay] = useState("Mon");
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  if (!profile || !user) return null;

  async function persistPlan(nextTasks: StudyPlanTask[]) {
    if (!user) return;
    setSaving(true);
    setSavedNotice(null);
    const difficultTopics = difficultInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const plan: StoredStudyPlan = {
      dailyMinutes,
      examDate,
      preferredSlot,
      difficultTopics,
      tasks: nextTasks,
      updatedAt: new Date().toISOString(),
    };

    try {
      await saveStudentStudyPlan(user.uid, plan);
      await refreshProfile();
      setSavedNotice("Study schedule saved with rest breaks.");
    } finally {
      setSaving(false);
    }
  }

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!profile) return;
    const difficultTopics = difficultInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const generated = generateRealisticStudyPlan({
      dailyMinutes,
      examDate,
      subjects: profile.preferences.subjects,
      difficultTopics,
      preferredSlot,
    });
    setTasks(generated);
    await persistPlan(generated);
  }

  async function handleRebalance() {
    if (!profile) return;
    const weakNames = (profile.weaknesses ?? []).map((w) => w.topic);
    const difficultTopics = Array.from(
      new Set([
        ...weakNames,
        ...difficultInput
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ])
    ).slice(0, 6);

    const rebalanced = rebalanceStudyPlanForMissedTasks({
      existingTasks: tasks,
      input: {
        dailyMinutes,
        examDate,
        subjects: profile.preferences.subjects,
        difficultTopics,
        preferredSlot,
      },
    });
    setTasks(rebalanced);
    await persistPlan(rebalanced);
  }

  async function handleToggleTask(taskId: string) {
    const next = tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    setTasks(next);
    await persistPlan(next);
  }

  async function handleDeleteTask(taskId: string) {
    const next = tasks.filter((t) => t.id !== taskId);
    setTasks(next);
    await persistPlan(next);
  }

  async function handleAddCustomTask(e: React.FormEvent) {
    e.preventDefault();
    if (!customTitle.trim() || !profile) return;
    const newTask: StudyPlanTask = {
      id: `custom-${Date.now()}`,
      dayLabel: customDay,
      timeSlot: "Flexible",
      subjectId: (profile.preferences.subjects[0] ?? "math") as SubjectId,
      title: customTitle.trim(),
      taskType: "learn",
      durationMinutes: 25,
      completed: false,
    };
    const next = [newTask, ...tasks];
    setTasks(next);
    setCustomTitle("");
    await persistPlan(next);
  }

  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <CalendarClock className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
            <span>Personalized Study Planner</span>
          </CardTitle>
          <CardDescription>
            Creates a realistic weekly routine capped at healthy daily hours—with built-in rest breaks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="sp-mins" className="mb-1.5 block text-sm font-medium">
                  Available Study Time (mins/day)
                </label>
                <input
                  id="sp-mins"
                  type="number"
                  min={30}
                  max={180}
                  step={15}
                  value={dailyMinutes}
                  onChange={(e) => setDailyMinutes(Number(e.target.value))}
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="sp-exam" className="mb-1.5 block text-sm font-medium">
                  Target Exam Date
                </label>
                <input
                  id="sp-exam"
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                />
              </div>

              <div>
                <label htmlFor="sp-slot" className="mb-1.5 block text-sm font-medium">
                  Preferred Study Time
                </label>
                <select
                  id="sp-slot"
                  value={preferredSlot}
                  onChange={(e) =>
                    setPreferredSlot(e.target.value as "morning" | "afternoon" | "evening")
                  }
                  className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="sp-diff" className="mb-1.5 block text-sm font-medium">
                Difficult Chapters or Topics (comma-separated)
              </label>
              <input
                id="sp-diff"
                type="text"
                value={difficultInput}
                onChange={(e) => setDifficultInput(e.target.value)}
                placeholder="e.g., Valency, Trigonometry, Electricity"
                className="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                <span>Generate Realistic Weekly Plan</span>
              </Button>
              {tasks.length > 0 && (
                <Button type="button" variant="outline" disabled={saving} onClick={handleRebalance}>
                  Rebalance Missed &amp; Weak Topics
                </Button>
              )}
              {savedNotice && (
                <span className="text-xs font-medium text-[var(--color-success)]">
                  {savedNotice}
                </span>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Add Custom Task */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Add Custom Study Task</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddCustomTask} className="flex flex-col gap-3 sm:flex-row">
            <select
              value={customDay}
              onChange={(e) => setCustomDay(e.target.value)}
              aria-label="Day of week"
              className="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            >
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder="e.g., Revise Class 10 Science formulas"
              aria-label="Custom study task"
              className="min-h-[42px] flex-1 rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-main)] px-3 text-sm"
            />
            <Button type="submit" variant="outline" size="sm" disabled={!customTitle.trim()}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Add Task</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Weekly Tasks List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Weekly Schedule</CardTitle>
            {tasks.length > 0 && (
              <Badge variant="primary">
                {completedCount} / {tasks.length} tasks done
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {tasks.length > 0 ? (
            <div className="space-y-2.5">
              {tasks.map((task) => (
                <div
                  key={task.id}
                  className={cn(
                    "flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3",
                    task.taskType === "rest"
                      ? "border-[var(--color-success)]/25 bg-[var(--color-success-soft)]/50"
                      : "border-[var(--border-default)] bg-[var(--bg-main)]"
                  )}
                >
                  <label className="flex items-start gap-3 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => handleToggleTask(task.id)}
                      className="mt-1 h-4 w-4 accent-[var(--color-primary)]"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="default">{task.dayLabel}</Badge>
                        <span className="text-xs text-[var(--text-muted)]">
                          {task.timeSlot} • {task.durationMinutes} mins
                        </span>
                        {task.taskType === "rest" && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-success)]">
                            <Coffee className="h-3.5 w-3.5" aria-hidden="true" />
                            Rest
                          </span>
                        )}
                      </div>
                      <p
                        className={cn(
                          "mt-1 text-sm font-medium",
                          task.completed && "line-through text-[var(--text-muted)]"
                        )}
                      >
                        {task.title}
                      </p>
                    </div>
                  </label>

                  <div className="flex items-center gap-2">
                    {task.completed && (
                      <CheckCircle2 className="h-4 w-4 text-[var(--color-success)]" />
                    )}
                    <button
                      type="button"
                      aria-label={`Remove ${task.title}`}
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-[var(--text-muted)] hover:text-[var(--color-error)] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-secondary)]">
              Set your daily study minutes and click <strong>Generate Realistic Weekly Plan</strong> above to build a balanced schedule.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function PlannerPage() {
  return (
    <AppShell title="Study Planner">
      <PlannerContent />
    </AppShell>
  );
}
