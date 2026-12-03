import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { ExamBookmarkRecord, ExamPracticeAttemptRecord } from "./types";

const LOCAL_BOOKMARKS_PREFIX = "exam_intel_bookmarks_";
const LOCAL_ATTEMPTS_PREFIX = "exam_intel_attempts_";

function readLocalList<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocalList<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items.slice(0, 100)));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Loads the signed-in student's saved CBSE Exam Intelligence bookmarks.
 * Strictly isolated under users/{uid}/examBookmarks.
 */
export async function listStudentExamBookmarks(uid: string): Promise<ExamBookmarkRecord[]> {
  const local = readLocalList<ExamBookmarkRecord>(`${LOCAL_BOOKMARKS_PREFIX}${uid}`);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const ref = collection(db, "users", uid, "examBookmarks");
    const q = query(ref, orderBy("savedAt", "desc"), limit(100));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as ExamBookmarkRecord);
    if (rows.length > 0) {
      writeLocalList(`${LOCAL_BOOKMARKS_PREFIX}${uid}`, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveStudentExamBookmark(
  uid: string,
  bookmark: ExamBookmarkRecord
): Promise<ExamBookmarkRecord[]> {
  const existing = readLocalList<ExamBookmarkRecord>(`${LOCAL_BOOKMARKS_PREFIX}${uid}`);
  const merged = [bookmark, ...existing.filter((b) => b.questionId !== bookmark.questionId)];
  writeLocalList(`${LOCAL_BOOKMARKS_PREFIX}${uid}`, merged);

  const db = getFirebaseDb();
  if (db) {
    try {
      const docRef = doc(db, "users", uid, "examBookmarks", bookmark.id);
      await setDoc(docRef, bookmark);
    } catch {
      // Local backup already saved
    }
  }
  return merged;
}

export async function removeStudentExamBookmark(
  uid: string,
  bookmarkId: string
): Promise<ExamBookmarkRecord[]> {
  const existing = readLocalList<ExamBookmarkRecord>(`${LOCAL_BOOKMARKS_PREFIX}${uid}`);
  const next = existing.filter((b) => b.id !== bookmarkId && b.questionId !== bookmarkId);
  writeLocalList(`${LOCAL_BOOKMARKS_PREFIX}${uid}`, next);

  const db = getFirebaseDb();
  if (db) {
    try {
      await deleteDoc(doc(db, "users", uid, "examBookmarks", bookmarkId));
    } catch {
      // Local backup already updated
    }
  }
  return next;
}

/**
 * Loads the signed-in student's CBSE Exam Intelligence practice test history.
 * Strictly isolated under users/{uid}/examPracticeTests.
 */
export async function listStudentExamAttempts(
  uid: string
): Promise<ExamPracticeAttemptRecord[]> {
  const local = readLocalList<ExamPracticeAttemptRecord>(`${LOCAL_ATTEMPTS_PREFIX}${uid}`);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const ref = collection(db, "users", uid, "examPracticeTests");
    const q = query(ref, orderBy("completedAt", "desc"), limit(50));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as ExamPracticeAttemptRecord);
    if (rows.length > 0) {
      writeLocalList(`${LOCAL_ATTEMPTS_PREFIX}${uid}`, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveStudentExamAttempt(
  uid: string,
  attempt: ExamPracticeAttemptRecord
): Promise<ExamPracticeAttemptRecord[]> {
  const existing = readLocalList<ExamPracticeAttemptRecord>(`${LOCAL_ATTEMPTS_PREFIX}${uid}`);
  const merged = [attempt, ...existing.filter((a) => a.id !== attempt.id)];
  writeLocalList(`${LOCAL_ATTEMPTS_PREFIX}${uid}`, merged);

  const db = getFirebaseDb();
  if (db) {
    try {
      const docRef = doc(db, "users", uid, "examPracticeTests", attempt.id);
      await setDoc(docRef, attempt);
    } catch {
      // Local backup already saved
    }
  }
  return merged;
}
