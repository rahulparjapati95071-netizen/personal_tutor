export type PlanTier = "free" | "basic" | "pro" | "premium";

export interface PlanUsageLimits {
  dailyMessages: number;
  weeklyQuizzes: number;
  learningMemoryEnabled: boolean;
  imageDoubtEnabled: boolean;
}

export const defaultPlanLimits: Record<PlanTier, PlanUsageLimits> = {
  free: {
    dailyMessages: 15,
    weeklyQuizzes: 2,
    learningMemoryEnabled: false,
    imageDoubtEnabled: false,
  },
  basic: {
    dailyMessages: 60,
    weeklyQuizzes: 10,
    learningMemoryEnabled: false,
    imageDoubtEnabled: false,
  },
  pro: {
    dailyMessages: 180,
    weeklyQuizzes: 999,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
  premium: {
    dailyMessages: 400,
    weeklyQuizzes: 999,
    learningMemoryEnabled: true,
    imageDoubtEnabled: true,
  },
};

export function getDailyMessageLimit(planId?: PlanTier): number {
  return defaultPlanLimits[planId ?? "free"].dailyMessages;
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
