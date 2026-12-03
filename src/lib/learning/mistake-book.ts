import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";

export const MISTAKE_ERROR_CATEGORIES = [
  "Conceptual mistake",
  "Calculation mistake",
  "Formula mistake",
  "Memory mistake",
  "Incomplete answer",
  "Missing keywords",
  "Misreading the question",
  "Time-management issue",
  "Presentation mistake",
] as const;

export type MistakeErrorCategory = (typeof MISTAKE_ERROR_CATEGORIES)[number];

export interface MistakeBookEntry {
  id: string;
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  errorCategory: MistakeErrorCategory;
  subject: string;
  chapter: string;
  topic: string;
  date: string;
  repeatCount: number;
  recommendedCorrection: string;
  revisionStatus: "needs_revision" | "in_progress" | "resolved";
  source: "board_examiner" | "mock_test" | "pyq_practice" | "manual";
}

export interface MistakeAnalyticsSummary {
  totalMistakes: number;
  pendingCount: number;
  resolvedCount: number;
  topCategories: Array<{ category: MistakeErrorCategory; count: number }>;
  repeatedChapters: Array<{ chapter: string; subject: string; count: number }>;
}

const LOCAL_PREFIX = "vidya_mistake_book_";

function readLocal(uid: string): MistakeBookEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(`${LOCAL_PREFIX}${uid}`);
    return raw ? (JSON.parse(raw) as MistakeBookEntry[]) : [];
  } catch {
    return [];
  }
}

function writeLocal(uid: string, items: MistakeBookEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(`${LOCAL_PREFIX}${uid}`, JSON.stringify(items.slice(0, 150)));
  } catch {
    // Ignore quota errors
  }
}

export async function listMistakeEntries(uid: string): Promise<MistakeBookEntry[]> {
  const local = readLocal(uid);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const ref = collection(db, "users", uid, "mistakes");
    const q = query(ref, orderBy("date", "desc"), limit(150));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as MistakeBookEntry);
    if (rows.length > 0) {
      writeLocal(uid, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveMistakeEntry(
  uid: string,
  entry: Omit<MistakeBookEntry, "id" | "date" | "repeatCount"> & { id?: string }
): Promise<MistakeBookEntry[]> {
  const existing = readLocal(uid);
  const normQ = entry.question.trim().toLowerCase();
  const duplicate = existing.find(
    (m) => m.question.trim().toLowerCase() === normQ && m.chapter === entry.chapter
  );

  const now = new Date().toISOString();
  const saved: MistakeBookEntry = duplicate
    ? {
        ...duplicate,
        studentAnswer: entry.studentAnswer || duplicate.studentAnswer,
        correctAnswer: entry.correctAnswer || duplicate.correctAnswer,
        errorCategory: entry.errorCategory,
        recommendedCorrection: entry.recommendedCorrection || duplicate.recommendedCorrection,
        repeatCount: duplicate.repeatCount + 1,
        revisionStatus: "needs_revision",
        date: now,
      }
    : {
        ...entry,
        id: entry.id || `mk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        repeatCount: 1,
        date: now,
      };

  const next = [saved, ...existing.filter((m) => m.id !== saved.id)];
  writeLocal(uid, next);

  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "users", uid, "mistakes", saved.id), saved);
    } catch {
      // Local backup saved
    }
  }
  return next;
}

export async function updateMistakeStatus(
  uid: string,
  id: string,
  revisionStatus: MistakeBookEntry["revisionStatus"],
  recommendedCorrection?: string
): Promise<MistakeBookEntry[]> {
  const existing = readLocal(uid);
  const next = existing.map((m) =>
    m.id === id
      ? {
          ...m,
          revisionStatus,
          recommendedCorrection: recommendedCorrection ?? m.recommendedCorrection,
        }
      : m
  );
  writeLocal(uid, next);

  const db = getFirebaseDb();
  if (db) {
    try {
      const payload: Record<string, unknown> = { revisionStatus };
      if (recommendedCorrection !== undefined) {
        payload.recommendedCorrection = recommendedCorrection;
      }
      await updateDoc(doc(db, "users", uid, "mistakes", id), payload);
    } catch {
      // Local backup updated
    }
  }
  return next;
}

export async function deleteMistakeEntry(
  uid: string,
  id: string
): Promise<MistakeBookEntry[]> {
  const existing = readLocal(uid);
  const next = existing.filter((m) => m.id !== id);
  writeLocal(uid, next);

  const db = getFirebaseDb();
  if (db) {
    try {
      await deleteDoc(doc(db, "users", uid, "mistakes", id));
    } catch {
      // Local backup updated
    }
  }
  return next;
}

export function computeMistakeAnalytics(entries: MistakeBookEntry[]): MistakeAnalyticsSummary {
  const catCounts = new Map<MistakeErrorCategory, number>();
  const chCounts = new Map<string, { chapter: string; subject: string; count: number }>();

  let resolvedCount = 0;
  for (const m of entries) {
    if (m.revisionStatus === "resolved") resolvedCount += 1;
    catCounts.set(m.errorCategory, (catCounts.get(m.errorCategory) || 0) + m.repeatCount);
    const key = `${m.subject}::${m.chapter}`;
    const cur = chCounts.get(key) || { chapter: m.chapter, subject: m.subject, count: 0 };
    cur.count += m.repeatCount;
    chCounts.set(key, cur);
  }

  return {
    totalMistakes: entries.length,
    pendingCount: entries.length - resolvedCount,
    resolvedCount,
    topCategories: Array.from(catCounts.entries())
      .map(([category, count]) => ({ category, count }))
      .sort((a, b) => b.count - a.count),
    repeatedChapters: Array.from(chCounts.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
  };
}
