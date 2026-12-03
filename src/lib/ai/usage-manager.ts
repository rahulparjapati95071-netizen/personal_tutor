export type PlanTier =
  | "free"
  | "student_plus"
  | "board_exam_pass"
  | "annual_student"
  | "basic"
  | "pro"
  | "premium";

export interface PlanUsageLimits {
  dailyMessages: number;
  weeklyQuizzes: number;
  monthlyEvaluations: number;
  monthlyMockTests: number;
  learningMemoryEnabled: boolean;
  imageDoubtEnabled: boolean;
}

export const defaultPlanLimits: Record<PlanTier, PlanUsageLimits> = {
  free: {
    dailyMessages: 15,
    weeklyQuizzes: 2,
    monthlyEvaluations: 2,
    monthlyMockTests: 2,
    learningMemoryEnabled: false,
    imageDoubtEnabled: false,
  },
  student_plus: {
    dailyMessages: 60,
    weeklyQuizzes: 15,
    monthlyEvaluations: 15,
    monthlyMockTests: 10,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
  board_exam_pass: {
    dailyMessages: 180,
    weeklyQuizzes: 50,
    monthlyEvaluations: 45,
    monthlyMockTests: 30,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
  annual_student: {
    dailyMessages: 250,
    weeklyQuizzes: 100,
    monthlyEvaluations: 120,
    monthlyMockTests: 80,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
  basic: {
    dailyMessages: 60,
    weeklyQuizzes: 10,
    monthlyEvaluations: 15,
    monthlyMockTests: 10,
    learningMemoryEnabled: false,
    imageDoubtEnabled: false,
  },
  pro: {
    dailyMessages: 180,
    weeklyQuizzes: 999,
    monthlyEvaluations: 45,
    monthlyMockTests: 30,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
  premium: {
    dailyMessages: 400,
    weeklyQuizzes: 999,
    monthlyEvaluations: 120,
    monthlyMockTests: 80,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
};

export function resolveEffectivePlanTier(params: {
  planId?: PlanTier;
  status?: string;
  expiresAt?: string;
  now?: Date;
}): PlanTier {
  const tier = params.planId ?? "free";
  if (tier === "free") return "free";
  if (params.status === "cancelled" || params.status === "expired") return "free";
  if (params.expiresAt) {
    const expMs = new Date(params.expiresAt).getTime();
    const nowMs = (params.now ?? new Date()).getTime();
    if (!Number.isNaN(expMs) && expMs < nowMs) {
      return "free";
    }
  }
  return tier;
}

export function getDailyMessageLimit(planId?: PlanTier): number {
  return (defaultPlanLimits[planId ?? "free"] ?? defaultPlanLimits.free).dailyMessages;
}

export function canSendTeacherMessage(params: {
  planId?: PlanTier;
  usedToday: number;
}): { allowed: boolean; limit: number; remaining: number } {
  const limit = getDailyMessageLimit(params.planId);
  const remaining = Math.max(0, limit - params.usedToday);
  return {
    allowed: params.usedToday < limit,
    limit,
    remaining,
  };
}

export function canUseFeatureQuota(params: {
  planId?: PlanTier;
  feature: "evaluation" | "mock_test";
  usedThisMonth: number;
}): { allowed: boolean; limit: number; remaining: number } {
  const limits = defaultPlanLimits[params.planId ?? "free"] ?? defaultPlanLimits.free;
  const limit =
    params.feature === "evaluation" ? limits.monthlyEvaluations : limits.monthlyMockTests;
  const remaining = Math.max(0, limit - params.usedThisMonth);
  return {
    allowed: params.usedThisMonth < limit,
    limit,
    remaining,
  };
}
