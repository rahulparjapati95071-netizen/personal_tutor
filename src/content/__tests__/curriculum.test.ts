import { describe, expect, it } from "vitest";
import {
  CURRICULUM_VERSION,
  getChapterById,
  getSubjectById,
  getSubjectsForClass,
} from "@/content/curriculum";
import { createInitialStudentProfile } from "@/lib/database/student-service";
import { getFriendlyAuthError } from "@/lib/firebase/auth-errors";

describe("Phase 2 Curriculum & Student Service", () => {
  it("provides all 5 core subjects for Class 9 and Class 10", () => {
    const class9 = getSubjectsForClass("Class 9");
    const class10 = getSubjectsForClass("Class 10");
    expect(class9).toHaveLength(5);
    expect(class10).toHaveLength(5);
    expect(CURRICULUM_VERSION.academicYear).toBe("2026-27");
  });

  it("retrieves Class 10 Science and Math chapters with worked examples and practice", () => {
    const math = getSubjectById("Class 10", "math");
    const sci = getSubjectById("Class 10", "science");
    expect(math?.chapters.length).toBeGreaterThanOrEqual(4);
    expect(sci?.chapters.length).toBeGreaterThanOrEqual(3);

    const ch = getChapterById("c10-sci-ch1");
    expect(ch?.chapter.title.en).toBe("Chemical Reactions and Equations");
    expect(ch?.chapter.examples.length).toBeGreaterThanOrEqual(1);
    expect(ch?.chapter.practiceQuestions.length).toBeGreaterThanOrEqual(1);
  });

  it("creates an honest initial student profile with zero fake progress", () => {
    const profile = createInitialStudentProfile({
      uid: "user-123",
      name: "Aarav",
      email: "aarav@vidyaai.example",
    });
    expect(profile.onboardingCompleted).toBe(false);
    expect(profile.role).toBe("student");
    expect(profile.todayStudyMinutes).toBe(0);
    expect(Object.keys(profile.chapterProgress)).toHaveLength(0);
    expect(profile.recentActivity).toHaveLength(0);
  });

  it("maps raw Firebase error codes to friendly messages", () => {
    const msg = getFriendlyAuthError({ code: "auth/invalid-credential" });
    expect(msg).not.toContain("auth/");
    expect(msg.length).toBeGreaterThan(10);
  });
});
