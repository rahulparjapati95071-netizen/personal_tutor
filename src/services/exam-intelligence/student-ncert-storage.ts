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
import type { StudentNcertBookmark, StudentReadingProgress } from "./types";

const LOCAL_PARA_BOOKMARKS = "ncert_intel_para_bookmarks_";
const LOCAL_READING_PROGRESS = "ncert_intel_reading_progress_";

function readLocal<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeLocal<T>(key: string, items: T[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(items.slice(0, 120)));
  } catch {
    // Ignore storage quota issues
  }
}

export async function listStudentNcertBookmarks(uid: string): Promise<StudentNcertBookmark[]> {
  const local = readLocal<StudentNcertBookmark>(`${LOCAL_PARA_BOOKMARKS}${uid}`);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const ref = collection(db, "users", uid, "ncertBookmarks");
    const q = query(ref, orderBy("savedAt", "desc"), limit(120));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => d.data() as StudentNcertBookmark);
    if (rows.length > 0) {
      writeLocal(`${LOCAL_PARA_BOOKMARKS}${uid}`, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveStudentNcertBookmark(
  uid: string,
  bookmark: StudentNcertBookmark
): Promise<StudentNcertBookmark[]> {
  const existing = readLocal<StudentNcertBookmark>(`${LOCAL_PARA_BOOKMARKS}${uid}`);
  const merged = [
    bookmark,
    ...existing.filter((b) => b.paragraphId !== bookmark.paragraphId),
  ];
  writeLocal(`${LOCAL_PARA_BOOKMARKS}${uid}`, merged);

  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "users", uid, "ncertBookmarks", bookmark.id), bookmark);
    } catch {
      // Local backup saved
    }
  }
  return merged;
}

export async function removeStudentNcertBookmark(
  uid: string,
  bookmarkIdOrParagraphId: string
): Promise<StudentNcertBookmark[]> {
  const existing = readLocal<StudentNcertBookmark>(`${LOCAL_PARA_BOOKMARKS}${uid}`);
  const target = existing.find(
    (b) => b.id === bookmarkIdOrParagraphId || b.paragraphId === bookmarkIdOrParagraphId
  );
  const next = existing.filter(
    (b) => b.id !== bookmarkIdOrParagraphId && b.paragraphId !== bookmarkIdOrParagraphId
  );
  writeLocal(`${LOCAL_PARA_BOOKMARKS}${uid}`, next);

  const db = getFirebaseDb();
  if (db && target) {
    try {
      await deleteDoc(doc(db, "users", uid, "ncertBookmarks", target.id));
    } catch {
      // Local backup updated
    }
  }
  return next;
}

export async function listStudentReadingProgress(
  uid: string
): Promise<StudentReadingProgress[]> {
  const local = readLocal<StudentReadingProgress>(`${LOCAL_READING_PROGRESS}${uid}`);
  const db = getFirebaseDb();
  if (!db) return local;

  try {
    const ref = collection(db, "users", uid, "ncertProgress");
    const snap = await getDocs(query(ref, limit(100)));
    const rows = snap.docs.map((d) => d.data() as StudentReadingProgress);
    if (rows.length > 0) {
      writeLocal(`${LOCAL_READING_PROGRESS}${uid}`, rows);
      return rows;
    }
    return local;
  } catch {
    return local;
  }
}

export async function saveStudentReadingProgress(
  uid: string,
  progress: StudentReadingProgress
): Promise<StudentReadingProgress[]> {
  const existing = readLocal<StudentReadingProgress>(`${LOCAL_READING_PROGRESS}${uid}`);
  const merged = [
    progress,
    ...existing.filter((p) => p.chapterId !== progress.chapterId),
  ];
  writeLocal(`${LOCAL_READING_PROGRESS}${uid}`, merged);

  const db = getFirebaseDb();
  if (db) {
    try {
      await setDoc(doc(db, "users", uid, "ncertProgress", progress.chapterId), progress);
    } catch {
      // Local backup saved
    }
  }
  return merged;
}
