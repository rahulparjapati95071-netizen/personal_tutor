import { describe, expect, it } from "vitest";
import { createInitialStudentProfile } from "@/lib/database/student-service";
import { computeExamReadiness } from "../readiness";

describe("Phase 1 Exam Readiness Score", () => {
  it("returns null score when a student has no chapters or test attempts yet", () => {
    const profile = createInitialStudentProfile({
      uid: "stu-new",
      name: "Diya",
      email: "diya@example.com",
    });
    const report = computeExamReadiness(profile, []);
    expect(report.score).toBeNull();
    expect(report.statusLabel).toBe("Not enough data yet");
    expect(report.breakdown.testAccuracyPct).toBeNull();
  });

  it("computes weighted readiness from real chapters, tests, and revision tasks", () => {
    const profile = createInitialStudentProfile({
      uid: "stu-active",
      name: "Rohan",
      email: "rohan@example.com",
    });
    profile.preferences.classLevel = "Class 12";
    profile.preferences.examTargetDate = "2027-02-15";
    profile.todayStudyMinutes = 45;
    profile.chapterProgress = {
      "c12-phy-ch1": {
        chapterId: "c12-phy-ch1",
        subjectId: "science",
        classLevel: "Class 12",
        status: "completed",
        minutesSpent: 50,
        updatedAt: "2026-12-03T10:00:00Z",
      },
    };
    profile.quizAttempts = [
      {
        id: "qa-1",
        kind: "test",
        classLevel: "Class 12",
        subjectId: "science",
        chapterTitle: "Electric Charges and Fields",
        totalMarks: 8,
        maxMarks: 10,
        correctCount: 8,
        totalQuestions: 10,
        accuracyPct: 80,
        createdAt: "2026-12-03T11:00:00Z",
      },
    ];
    profile.weaknesses = [
      {
        id: "wk-1",
        topic: "Gauss Law Applications",
        subjectId: "science",
        chapterId: "c12-phy-ch1",
        incorrectCount: 2,
        totalAttempts: 3,
        confidence: "confirmed_weakness",
        lastPracticedAt: "2026-12-03T11:00:00Z",
      },
    ];

    const report = computeExamReadiness(
      profile,
      [],
      new Date("2026-12-03T12:00:00Z")
    );
    expect(report.score).not.toBeNull();
    expect(report.score!).toBeGreaterThan(20);
    expect(report.breakdown.testAccuracyPct).toBe(80);
    expect(report.weakChapters).toContain("Gauss Law Applications");
    expect(report.boardCountdown.daysRemaining).toBe(74);
    expect(report.disclaimer).toContain("not an official CBSE score");
  });
});
