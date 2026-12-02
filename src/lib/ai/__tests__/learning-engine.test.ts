import { describe, expect, it } from "vitest";
import { retrieveCurriculumContext } from "@/lib/ai/curriculum-retrieval";
import {
  buildTeacherSystemPrompt,
  teachingModeMetadata,
  type TeachingMode,
} from "@/lib/ai/teaching-engine";
import { canSendTeacherMessage } from "@/lib/ai/usage-manager";
import { evaluateQuizAttempt } from "@/lib/ai/answer-evaluator";
import { classifyWeaknessConfidence, mergeWeaknessRecords } from "@/lib/ai/learning-memory";
import { generateRealisticStudyPlan } from "@/lib/planner/study-planner";
import { checkRateLimit } from "@/lib/security/rate-limit";

describe("Phase 3–6 AI, Quiz, Memory, Planner & Security Modules", () => {
  it("supports all 7 teaching modes and trilingual system prompts", () => {
    const lesson = retrieveCurriculumContext({
      classLevel: "Class 10",
      subjectId: "science",
      chapterId: "c10-sci-ch1",
    });

    expect(lesson.sourceLabel).toContain("Class 10 Science");
    const modes = Object.keys(teachingModeMetadata) as TeachingMode[];
    expect(modes).toHaveLength(7);

    const hiPrompt = buildTeacherSystemPrompt({
      board: "CBSE",
      classLevel: "Class 10",
      language: "hi",
      subjectId: "science",
      learningLevel: "beginner",
      mode: "step_by_step",
      lesson,
    });

    expect(hiPrompt).toContain("Devanagari");
    expect(hiPrompt).toContain("Never promise or guarantee exam marks");
  });

  it("enforces daily plan message limits and rate limits", () => {
    expect(canSendTeacherMessage({ planId: "free", usedToday: 14 }).allowed).toBe(true);
    expect(canSendTeacherMessage({ planId: "free", usedToday: 15 }).allowed).toBe(false);
    expect(canSendTeacherMessage({ planId: "pro", usedToday: 150 }).allowed).toBe(true);

    const key = `test-rl-${Date.now()}`;
    expect(checkRateLimit({ key, maxRequests: 2, windowMs: 10000 }).allowed).toBe(true);
    expect(checkRateLimit({ key, maxRequests: 2, windowMs: 10000 }).allowed).toBe(true);
    expect(checkRateLimit({ key, maxRequests: 2, windowMs: 10000 }).allowed).toBe(false);
  });

  it("evaluates quiz attempts accurately and classifies weakness confidence", () => {
    const summary = evaluateQuizAttempt(
      [
        {
          id: "q1",
          type: "mcq",
          topic: "Valency",
          question: "Formula of MgCl2?",
          options: ["MgCl", "MgCl2"],
          correctAnswer: "MgCl2",
          explanation: "Cross +2 and -1.",
          marks: 1,
        },
        {
          id: "q2",
          type: "numerical",
          topic: "Balancing",
          question: "Coefficient of Fe in 3Fe + 4H2O?",
          correctAnswer: "3",
          explanation: "3 Fe atoms on RHS.",
          marks: 2,
        },
      ],
      { q1: "MgCl2", q2: "2" }
    );

    expect(summary.totalMarks).toBe(1);
    expect(summary.maxMarks).toBe(3);
    expect(summary.correctCount).toBe(1);
    expect(summary.incorrectCount).toBe(1);

    expect(classifyWeaknessConfidence({ incorrectCount: 1, totalAttempts: 1 })).toBe(
      "insufficient_data"
    );
    expect(classifyWeaknessConfidence({ incorrectCount: 2, totalAttempts: 3 })).toBe(
      "confirmed_weakness"
    );

    const merged = mergeWeaknessRecords([], [
      { topic: "Balancing", subjectId: "science", chapterId: "c10-sci-ch1", correct: false },
      { topic: "Balancing", subjectId: "science", chapterId: "c10-sci-ch1", correct: false },
    ]);
    expect(merged[0]?.confidence).toBe("confirmed_weakness");
  });

  it("generates realistic study plans including mandatory rest slots", () => {
    const tasks = generateRealisticStudyPlan({
      dailyMinutes: 90,
      examDate: "2027-02-15",
      subjects: ["math", "science"],
      difficultTopics: ["Quadratic Equations", "Valency"],
      preferredSlot: "evening",
    });

    expect(tasks.length).toBeGreaterThan(10);
    expect(tasks.some((t) => t.taskType === "rest")).toBe(true);
  });
});
