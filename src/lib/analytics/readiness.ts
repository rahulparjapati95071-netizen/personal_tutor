import { getSubjectsForClass } from "@/content/curriculum";
import { getSubjectsForExamClass } from "@/lib/exam-intelligence/curriculum-2027";
import type { ExamPracticeAttemptRecord } from "@/lib/exam-intelligence/types";
import type { StudentProfile } from "@/types/student";

export interface ExamReadinessReport {
  score: number | null;
  statusLabel:
    | "Not enough data yet"
    | "Building Foundation"
    | "Developing Readiness"
    | "Board-Ready Momentum";
  breakdown: {
    syllabusCoveragePct: number;
    testAccuracyPct: number | null;
    revisionCompletionPct: number;
    consistencyPct: number;
  };
  strongChapters: string[];
  weakChapters: string[];
  pendingRevisionCount: number;
  boardCountdown: {
    daysRemaining: number | null;
    label: string;
    isOfficialDate: boolean;
  };
  methodology: string;
  dataFreshness: string;
  disclaimer: string;
}

/**
 * Computes an honest, evidence-based study readiness indicator from actual
 * syllabus coverage, quiz/mock attempts, revision tasks, and consistency.
 * Never fabricates a score from login/attendance alone.
 */
export function computeExamReadiness(
  profile: StudentProfile,
  examAttempts: ExamPracticeAttemptRecord[] = [],
  now: Date = new Date()
): ExamReadinessReport {
  const cls = profile.preferences.classLevel;

  let totalChapters = 0;
  const chapterNameById = new Map<string, string>();

  if (cls === "Class 12") {
    const c12Subjects = getSubjectsForExamClass("Class 12");
    for (const s of c12Subjects) {
      totalChapters += s.chapters.length;
      for (const ch of s.chapters) {
        chapterNameById.set(ch.id, ch.nameEn);
      }
    }
  } else {
    const legacySubjects = getSubjectsForClass(cls);
    const chosen = legacySubjects.filter((s) => profile.preferences.subjects.includes(s.id));
    const active = chosen.length > 0 ? chosen : legacySubjects;
    for (const s of active) {
      totalChapters += s.chapters.length;
      for (const ch of s.chapters) {
        chapterNameById.set(ch.id, ch.title.en);
      }
    }
  }

  const progressEntries = Object.values(profile.chapterProgress ?? {});
  const completedCount = progressEntries.filter((p) => p.status === "completed").length;
  const inProgressCount = progressEntries.filter((p) => p.status === "in_progress").length;
  const syllabusCoveragePct =
    totalChapters > 0
      ? Math.min(100, Math.round(((completedCount + inProgressCount * 0.4) / totalChapters) * 100))
      : 0;

  const strongChapters = progressEntries
    .filter((p) => p.status === "completed")
    .map((p) => chapterNameById.get(p.chapterId) || p.chapterId)
    .slice(0, 5);

  const weakChapters = Array.from(
    new Set(
      (profile.weaknesses ?? [])
        .filter((w) => w.confidence !== "insufficient_data" || w.incorrectCount >= 1)
        .map((w) => w.topic)
    )
  ).slice(0, 5);

  // Combine legacy quizAttempts + Exam Intelligence practice attempts
  const allScores: number[] = [
    ...(profile.quizAttempts ?? []).map((a) => a.accuracyPct),
    ...examAttempts.map((a) => a.accuracyPct),
  ];
  const testAccuracyPct =
    allScores.length > 0
      ? Math.round(allScores.reduce((sum, v) => sum + v, 0) / allScores.length)
      : null;

  const planTasks = profile.studyPlan?.tasks ?? [];
  const studyTasks = planTasks.filter((t) => t.taskType !== "rest");
  const completedTasks = studyTasks.filter((t) => t.completed).length;
  const pendingRevisionCount = studyTasks.filter(
    (t) => !t.completed && (t.taskType === "revision" || t.taskType === "test")
  ).length;
  const revisionCompletionPct =
    studyTasks.length > 0 ? Math.round((completedTasks / studyTasks.length) * 100) : 0;

  const plannedMinutes = Math.max(15, profile.preferences.dailyGoalMinutes || 45);
  const minuteRatio = Math.min(1, (profile.todayStudyMinutes || 0) / plannedMinutes);
  const activityFactor = Math.min(1, (profile.recentActivity?.length || 0) / 5);
  const consistencyPct = Math.round((minuteRatio * 0.6 + activityFactor * 0.4) * 100);

  // Require real learning evidence (chapters completed/started OR test attempts) before displaying a readiness number
  const hasRealEvidence =
    completedCount > 0 || inProgressCount > 0 || allScores.length > 0;

  let score: number | null = null;
  let statusLabel: ExamReadinessReport["statusLabel"] = "Not enough data yet";

  if (hasRealEvidence) {
    const accuracyTerm = testAccuracyPct ?? syllabusCoveragePct;
    const weighted =
      syllabusCoveragePct * 0.35 +
      accuracyTerm * 0.35 +
      revisionCompletionPct * 0.15 +
      consistencyPct * 0.15;
    score = Math.max(1, Math.min(100, Math.round(weighted)));
    statusLabel =
      score >= 75
        ? "Board-Ready Momentum"
        : score >= 45
          ? "Developing Readiness"
          : "Building Foundation";
  }

  // Board countdown without fabricating an unverified official CBSE date
  const targetStr = profile.preferences.examTargetDate || profile.studyPlan?.examDate;
  let boardCountdown: ExamReadinessReport["boardCountdown"] = {
    daysRemaining: null,
    label: "Target window: Feb 2027 (official CBSE date sheet pending)",
    isOfficialDate: false,
  };
  if (targetStr) {
    const parsedDate = new Date(targetStr);
    if (!Number.isNaN(parsedDate.getTime())) {
      const diffDays = Math.ceil(
        (parsedDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays >= 0) {
        boardCountdown = {
          daysRemaining: diffDays,
          label: `${diffDays} day${diffDays === 1 ? "" : "s"} to your target exam date (${targetStr})`,
          isOfficialDate: false,
        };
      }
    }
  }

  const latestTimestamps = [
    profile.updatedAt,
    profile.lastStudied?.updatedAt,
    ...(profile.quizAttempts ?? []).map((a) => a.createdAt),
    ...examAttempts.map((a) => a.completedAt),
  ].filter(Boolean) as string[];
  latestTimestamps.sort();
  const dataFreshness =
    latestTimestamps[latestTimestamps.length - 1] || now.toISOString();

  return {
    score,
    statusLabel,
    breakdown: {
      syllabusCoveragePct,
      testAccuracyPct,
      revisionCompletionPct,
      consistencyPct,
    },
    strongChapters,
    weakChapters,
    pendingRevisionCount,
    boardCountdown,
    methodology:
      "Weighted from actual syllabus coverage (35%), quiz/mock test accuracy (35%), study/revision task completion (15%), and study consistency (15%).",
    dataFreshness,
    disclaimer:
      "Evidence-based preparation indicator derived from your recorded progress — not an official CBSE score or guaranteed board exam result.",
  };
}
