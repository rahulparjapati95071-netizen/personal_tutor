import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { evaluateBoardAnswer } from "@/lib/ai/board-examiner";
import { canUseFeatureQuota, resolveEffectivePlanTier } from "@/lib/ai/usage-manager";
import {
  getPlanAmountPaise,
  getPlanDurationDays,
  verifyRazorpayWebhookSignature,
} from "@/lib/payments/razorpay";
import { rebalanceStudyPlanForMissedTasks } from "@/lib/planner/study-planner";
import {
  computeMistakeAnalytics,
  MISTAKE_ERROR_CATEGORIES,
  type MistakeBookEntry,
} from "../mistake-book";
import {
  buildRevisionTasksFromSources,
  computeNextRevisionSchedule,
  summarizeRevisionQueue,
} from "../revision-engine";

describe("Phase 3 & 4 — AI Board Examiner & Mistake Book", () => {
  it("flags empty/unreadable response cleanly without fabricating marks", async () => {
    const res = await evaluateBoardAnswer({
      classLevel: "Class 10",
      subject: "Science",
      chapter: "Life Processes",
      questionText: "Write balanced equation for photosynthesis.",
      maxMarks: 3,
      typedAnswer: "",
    });
    expect(res.handwritingReadable).toBe(false);
    expect(res.estimatedMarks).toBe(0);
    expect(res.disclaimer.toLowerCase()).toContain("never an official");
  });

  it("computes Mistake Book analytics across categories and chapters", () => {
    expect(MISTAKE_ERROR_CATEGORIES).toHaveLength(9);
    const entries: MistakeBookEntry[] = [
      {
        id: "m1",
        question: "Q1",
        studentAnswer: "x=2",
        correctAnswer: "x=2,-2",
        errorCategory: "Formula mistake",
        subject: "Mathematics",
        chapter: "Quadratic Equations",
        topic: "Roots",
        date: "2026-12-03T10:00:00Z",
        repeatCount: 2,
        recommendedCorrection: "Remember +/- root",
        revisionStatus: "needs_revision",
        source: "board_examiner",
      },
      {
        id: "m2",
        question: "Q2",
        studentAnswer: "CO2 only",
        correctAnswer: "6CO2 + 6H2O -> C6H12O6 + 6O2",
        errorCategory: "Missing keywords",
        subject: "Science",
        chapter: "Life Processes",
        topic: "Photosynthesis",
        date: "2026-12-03T11:00:00Z",
        repeatCount: 1,
        recommendedCorrection: "Balance equation",
        revisionStatus: "resolved",
        source: "manual",
      },
    ];
    const summary = computeMistakeAnalytics(entries);
    expect(summary.totalMistakes).toBe(2);
    expect(summary.pendingCount).toBe(1);
    expect(summary.resolvedCount).toBe(1);
    expect(summary.topCategories[0].category).toBe("Formula mistake");
  });
});

describe("Phase 5 — Smart Revision Engine & Adaptive Study Planner", () => {
  it("advances spaced intervals on confident recall and resets to Day 1 on errors", () => {
    const now = new Date("2026-12-03T12:00:00Z");
    const adv = computeNextRevisionSchedule({
      currentIntervalIndex: 0,
      correct: true,
      confidence: 3,
      now,
    });
    expect(adv.nextIntervalDays).toBe(3);

    const hold = computeNextRevisionSchedule({
      currentIntervalIndex: 2,
      correct: true,
      confidence: 1,
      now,
    });
    expect(hold.nextIntervalDays).toBe(7);

    const reset = computeNextRevisionSchedule({
      currentIntervalIndex: 3,
      correct: false,
      confidence: 1,
      now,
    });
    expect(reset.nextIntervalDays).toBe(1);
  });

  it("builds due revision tasks from unresolved mistakes and categorizes queue", () => {
    const now = new Date("2026-12-03T12:00:00Z");
    const tasks = buildRevisionTasksFromSources({
      existing: [],
      mistakes: [
        {
          id: "m1",
          question: "State Ohm's Law",
          studentAnswer: "V = I/R",
          correctAnswer: "V = IR",
          errorCategory: "Formula mistake",
          subject: "Science",
          chapter: "Electricity",
          topic: "Ohm's Law",
          date: now.toISOString(),
          repeatCount: 1,
          recommendedCorrection: "Review V=IR",
          revisionStatus: "needs_revision",
          source: "board_examiner",
        },
      ],
      weaknesses: [],
      now,
    });
    expect(tasks).toHaveLength(1);
    const q = summarizeRevisionQueue(tasks, now);
    expect(q.dueToday).toHaveLength(1);
  });

  it("rebalances missed study tasks cleanly without exceeding realistic caps", () => {
    const tasks = rebalanceStudyPlanForMissedTasks({
      existingTasks: [
        {
          id: "t1",
          dayLabel: "Mon",
          timeSlot: "07:00 AM",
          subjectId: "math",
          title: "Focus session: Quadratic Equations",
          taskType: "practice",
          durationMinutes: 30,
          completed: false,
        },
      ],
      input: {
        dailyMinutes: 60,
        examDate: "2027-02-15",
        subjects: ["math", "science"],
        difficultTopics: ["Electricity"],
        preferredSlot: "evening",
      },
    });
    expect(tasks.length).toBeGreaterThan(5);
    expect(tasks.some((t) => t.title.includes("Quadratic Equations"))).toBe(true);
  });
});

describe("Phase 8 — Freemium Plans, Expiry & Razorpay Webhook Security", () => {
  it("computes launch plan prices & durations accurately", () => {
    expect(getPlanAmountPaise("student_plus", "monthly")).toBe(9900);
    expect(getPlanAmountPaise("board_exam_pass", "seasonal_90d")).toBe(29900);
    expect(getPlanAmountPaise("annual_student", "annual")).toBe(69900);
    expect(getPlanDurationDays("board_exam_pass", "seasonal_90d")).toBe(90);
    expect(getPlanDurationDays("annual_student", "annual")).toBe(365);
  });

  it("expires lapsed subscriptions back to free tier and enforces feature quotas", () => {
    expect(
      resolveEffectivePlanTier({
        planId: "board_exam_pass",
        status: "active",
        expiresAt: "2026-01-01T00:00:00Z",
        now: new Date("2026-12-03T12:00:00Z"),
      })
    ).toBe("free");

    expect(
      canUseFeatureQuota({ planId: "free", feature: "evaluation", usedThisMonth: 2 }).allowed
    ).toBe(false);
    expect(
      canUseFeatureQuota({ planId: "student_plus", feature: "evaluation", usedThisMonth: 2 })
        .allowed
    ).toBe(true);
  });

  it("verifies Razorpay webhook HMAC-SHA256 signatures strictly", () => {
    const rawBody = JSON.stringify({ event: "payment.captured" });
    const secret = "whsec_test_123";
    const sig = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    expect(verifyRazorpayWebhookSignature({ rawBody, signature: sig, webhookSecret: secret })).toBe(
      true
    );
    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signature: "f".repeat(sig.length),
        webhookSecret: secret,
      })
    ).toBe(false);
  });
});
