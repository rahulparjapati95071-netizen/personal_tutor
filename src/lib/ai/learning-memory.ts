import type { SubjectId } from "@/types/student";

export type WeaknessConfidence =
  | "confirmed_weakness"
  | "possible_weakness"
  | "insufficient_data";

export interface TopicWeaknessRecord {
  id: string;
  topic: string;
  subjectId: SubjectId;
  chapterId: string;
  incorrectCount: number;
  totalAttempts: number;
  confidence: WeaknessConfidence;
  lastPracticedAt: string;
}

export interface LearningMemoryItem {
  id: string;
  subjectId: SubjectId;
  chapterId: string;
  topic: string;
  status: "studied" | "understood" | "needs_revision";
  note?: string;
  updatedAt: string;
}

/**
 * Classifies topic mastery carefully without permanently labeling a student as weak.
 */
export function classifyWeaknessConfidence(params: {
  incorrectCount: number;
  totalAttempts: number;
}): WeaknessConfidence {
  if (params.totalAttempts < 2) {
    return "insufficient_data";
  }
  const errorRate = params.incorrectCount / params.totalAttempts;
  if (params.incorrectCount >= 2 && errorRate >= 0.5) {
    return "confirmed_weakness";
  }
  if (params.incorrectCount >= 1 && errorRate >= 0.3) {
    return "possible_weakness";
  }
  return "insufficient_data";
}

/**
 * Updates weakness records from a completed quiz/practice evaluation.
 */
export function mergeWeaknessRecords(
  existing: TopicWeaknessRecord[],
  updates: Array<{
    topic: string;
    subjectId: SubjectId;
    chapterId: string;
    correct: boolean;
  }>
): TopicWeaknessRecord[] {
  const byKey = new Map<string, TopicWeaknessRecord>();
  for (const item of existing) {
    byKey.set(`${item.chapterId}:${item.topic.toLowerCase()}`, item);
  }

  const now = new Date().toISOString();
  for (const upd of updates) {
    const key = `${upd.chapterId}:${upd.topic.toLowerCase()}`;
    const prev = byKey.get(key);
    const totalAttempts = (prev?.totalAttempts ?? 0) + 1;
    const incorrectCount = (prev?.incorrectCount ?? 0) + (upd.correct ? 0 : 1);

    if (upd.correct && incorrectCount === 0 && prev) {
      // Clear once resolved with solid accuracy
      byKey.delete(key);
      continue;
    }

    const confidence = classifyWeaknessConfidence({ incorrectCount, totalAttempts });
    byKey.set(key, {
      id: prev?.id ?? `wk-${upd.chapterId}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      topic: upd.topic,
      subjectId: upd.subjectId,
      chapterId: upd.chapterId,
      incorrectCount,
      totalAttempts,
      confidence,
      lastPracticedAt: now,
    });
  }

  return Array.from(byKey.values()).slice(0, 30);
}
