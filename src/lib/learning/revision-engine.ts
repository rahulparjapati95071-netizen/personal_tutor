import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  setDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { TopicWeaknessRecord } from "@/lib/ai/learning-memory";
import type { MistakeBookEntry } from "./mistake-book";

export const SPACED_INTERVALS_DAYS = [1, 3, 7, 14, 30] as const;

export interface RevisionTaskRecord {
  id: string;
  sourceId?: string;
  subject: string;
  chapter: string;
  topic: string;
  promptQuestion: string;
  expectedAnswer: string;
  intervalIndex: number;
  intervalDays: number;
  nextDueAt: string;
  lastReviewedAt?: string;
  reviewCount: number;
  missCount: number;
  status: "due" | "completed";
}

/**
 * Adaptive spaced-repetition update based on correctness & confidence (1=low, 2=medium, 3=high).
 * Never treats the 1-3-7-14-30 ladder as rigid: wrong answers reset to Day 1; low confidence holds interval.
 */
export function computeNextRevisionSchedule(params: {
  currentIntervalIndex: number;
  correct: boolean;
  confidence: 1 | 2 | 3;
  now?: Date;
}): { nextIndex: number; nextIntervalDays: number; nextDueAt: string } {
  const now = params.now ?? new Date();
  let nextIndex = params.currentIntervalIndex;

  if (!params.correct) {
    nextIndex = 0;
  } else if (params.confidence === 1) {
    nextIndex = Math.max(0, params.currentIntervalIndex);
  } else if (params.confidence === 3) {
    nextIndex = Math.min(SPACED_INTERVALS_DAYS.length - 1, params.currentIntervalIndex + 1);
  } else {
    nextIndex = Math.min(
      SPACED_INTERVALS_DAYS.length - 1,
      params.currentIntervalIndex + (params.currentIntervalIndex === 0 ? 1 : 0)
    );
  }

  const nextIntervalDays = SPACED_INTERVALS_DAYS[nextIndex];
  const due = new Date(now.getTime() + nextIntervalDays * 24 * 60 * 60 * 1000);
  return {
    nextIndex,
    nextIntervalDays,
    nextDueAt: due.toISOString(),
  };
}

export function buildRevisionTasksFromSources(params: {
  existing: RevisionTaskRecord[];
  mistakes: MistakeBookEntry[];
  weaknesses: TopicWeaknessRecord[];
  now?: Date;
}): RevisionTaskRecord[] {
  const nowIso = (params.now ?? new Date()).toISOString();
  const byKey = new Map<string, RevisionTaskRecord>();
  for (const t of params.existing) {
    byKey.set(t.sourceId || t.id, t);
  }

  for (const m of params.mistakes) {
    if (m.revisionStatus === "resolved") continue;
    const key = `mistake:${m.id}`;
    if (byKey.has(key)) continue;
    byKey.set(key, {
      id: `rev-${m.id}`,
      sourceId: key,
      subject: m.subject,
      chapter: m.chapter,
      topic: m.topic,
      promptQuestion: m.question,
      expectedAnswer: m.correctAnswer,
      intervalIndex: 0,
      intervalDays: SPACED_INTERVALS_DAYS[0],
      nextDueAt: nowIso,
      reviewCount: 0,
      missCount: m.repeatCount,
      status: "due",
    });
  }

  for (const w of params.weaknesses) {
    const key = `weak:${w.id}`;
    if (byKey.has(key)) continue;
    byKey.set(key, {
      id: `rev-${w.id}`,
      sourceId: key,
      subject: w.subjectId,
      chapter: w.chapterId,
      topic: w.topic,
      promptQuestion: `Explain and solve a core board problem on: ${w.topic}`,
      expectedAnswer: `Review NCERT key concepts and steps for ${w.topic}.`,
      intervalIndex: 0,
      intervalDays: SPACED_INTERVALS_DAYS[0],
      nextDueAt: nowIso,
      reviewCount: 0,
      missCount: w.incorrectCount,
      status: "due",
    });
  }

  return Array.from(byKey.values());
}

export function summarizeRevisionQueue(
  tasks: RevisionTaskRecord[],
  now: Date = new Date()
) {
  const endOfToday = new Date(now);
  endOfToday.setHours(23, 59, 59, 999);
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);

  const overdue: RevisionTaskRecord[] = [];
  const dueToday: RevisionTaskRecord[] = [];
  const upcoming: RevisionTaskRecord[] = [];
  const completedToday: RevisionTaskRecord[] = [];

  for (const t of tasks) {
    const dueMs = new Date(t.nextDueAt).getTime();
    if (t.lastReviewedAt && new Date(t.lastReviewedAt) >= startOfToday && dueMs > endOfToday.getTime()) {
      completedToday.push(t);
    } else if (dueMs < startOfToday.getTime()) {
      overdue.push(t);
    } else if (dueMs <= endOfToday.getTime()) {
      dueToday.push(t);
    } else {
      upcoming.push(t);
    }
  }

  return { overdue, dueToday, upcoming, completedToday };
}

const LOCAL_PREFIX = "vidya_revision_tasks_";

function readLocal(uid: string): RevisionTaskRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${LOCAL_PREFIX}${uid}`);
    return raw ? (JSON.parse(raw) as RevisionTaskRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(uid: string, tasks: RevisionTaskRecord[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${LOCAL_PREFIX}${uid}`, JSON.stringify(tasks.slice(0, 150)));
  } catch {
    // Ignore storage quota errors
  }
}

export async function listRevisionTasks(uid: string): Promise<RevisionTaskRecord[]> {
  const local = readLocal(uid);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const q = query(collection(db, "users", uid, "revisionTasks"), limit(150));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as RevisionTaskRecord);
    if (rows.length > 0) {
      writeLocal(uid, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveRevisionTask(
  uid: string,
  task: RevisionTaskRecord
): Promise<RevisionTaskRecord[]> {
  const existing = readLocal(uid);
  const next = [task, ...existing.filter((t) => t.id !== task.id)];
  writeLocal(uid, next);

  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "users", uid, "revisionTasks", task.id), task);
    } catch {
      // Local backup saved
    }
  }
  return next;
}
