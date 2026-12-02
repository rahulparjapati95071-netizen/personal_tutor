import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type {
  ActivityRecord,
  ChapterProgressRecord,
  ClassOption,
  ParentalConsentRecord,
  StudentPreferences,
  StudentProfile,
  SubjectId,
  SubscriptionRecord,
} from "@/types/student";

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export const defaultStudentPreferences: StudentPreferences = {
  board: "CBSE",
  classLevel: "Class 10",
  language: "en",
  subjects: ["math", "science"],
  goals: ["understand_concepts"],
  learningLevel: "assess_me",
  dailyGoalMinutes: 45,
  remindersEnabled: true,
};

export function createInitialStudentProfile(params: {
  uid: string;
  name: string;
  email: string;
  parentalConsent?: ParentalConsentRecord;
}): StudentProfile {
  const now = new Date().toISOString();
  return {
    uid: params.uid,
    name: params.name.trim(),
    email: params.email.trim(),
    role: "student",
    onboardingCompleted: false,
    parentalConsent: params.parentalConsent ?? {
      isUnder18: true,
      consentGiven: false,
    },
    preferences: defaultStudentPreferences,
    subscription: {
      planId: "free",
      billingCycle: "monthly",
      status: "active",
      sandboxMode: true,
      startedAt: now,
    },
    todayStudyMinutes: 0,
    todayStudyDate: getTodayDateString(),
    chapterProgress: {},
    recentActivity: [],
    createdAt: now,
    updatedAt: now,
  };
}

export async function getOrCreateStudentProfile(params: {
  uid: string;
  name: string;
  email: string;
  parentalConsent?: ParentalConsentRecord;
}): Promise<StudentProfile> {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Database is not configured.");
  }

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    const data = snap.data() as StudentProfile;
    const today = getTodayDateString();
    if (data.todayStudyDate !== today) {
      return {
        ...data,
        todayStudyDate: today,
        todayStudyMinutes: 0,
      };
    }
    return data;
  }

  const initial = createInitialStudentProfile(params);
  await setDoc(ref, initial);
  return initial;
}

export async function fetchStudentProfile(uid: string): Promise<StudentProfile | null> {
  const db = getFirebaseDb();
  if (!db) return null;

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const data = snap.data() as StudentProfile;
  const today = getTodayDateString();
  if (data.todayStudyDate !== today) {
    return {
      ...data,
      todayStudyDate: today,
      todayStudyMinutes: 0,
    };
  }
  return data;
}

export async function completeStudentOnboarding(params: {
  uid: string;
  name?: string;
  parentalConsent: ParentalConsentRecord;
  preferences: StudentPreferences;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);
  const existing = snap.exists() ? (snap.data() as StudentProfile) : null;
  const now = new Date().toISOString();

  const onboardingActivity: ActivityRecord = {
    id: `onboarding-${Date.now()}`,
    type: "onboarding_completed",
    title: `Personalized learning plan for ${params.preferences.classLevel} (${params.preferences.board})`,
    timestamp: now,
  };

  const recentActivity = [
    onboardingActivity,
    ...(existing?.recentActivity ?? []).filter((a) => a.type !== "onboarding_completed"),
  ].slice(0, 12);

  await updateDoc(ref, {
    ...(params.name ? { name: params.name.trim() } : {}),
    onboardingCompleted: true,
    parentalConsent: params.parentalConsent,
    preferences: params.preferences,
    recentActivity,
    updatedAt: now,
  });
}

export async function updateStudentSettings(params: {
  uid: string;
  name: string;
  preferences: StudentPreferences;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  await updateDoc(ref, {
    name: params.name.trim(),
    preferences: params.preferences,
    updatedAt: new Date().toISOString(),
  });
}

export async function recordChapterStudy(params: {
  uid: string;
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId: string;
  chapterTitle: string;
  sectionLabel: string;
  status: "in_progress" | "completed";
  minutesToAdd?: number;
}): Promise<StudentProfile | null> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;

  const existing = snap.data() as StudentProfile;
  const now = new Date().toISOString();
  const today = getTodayDateString();
  const prevMinutes = existing.todayStudyDate === today ? existing.todayStudyMinutes || 0 : 0;
  const addedMinutes = params.minutesToAdd ?? 0;

  const prevRecord = existing.chapterProgress?.[params.chapterId];
  const nextStatus =
    prevRecord?.status === "completed" ? "completed" : params.status;

  const nextChapterRecord: ChapterProgressRecord = {
    chapterId: params.chapterId,
    subjectId: params.subjectId,
    classLevel: params.classLevel,
    status: nextStatus,
    lastSection: params.sectionLabel,
    minutesSpent: (prevRecord?.minutesSpent ?? 0) + addedMinutes,
    updatedAt: now,
  };

  const nextProgress = {
    ...(existing.chapterProgress ?? {}),
    [params.chapterId]: nextChapterRecord,
  };

  const activityItem: ActivityRecord = {
    id: `${params.chapterId}-${Date.now()}`,
    type: nextStatus === "completed" ? "chapter_completed" : "chapter_started",
    title:
      nextStatus === "completed"
        ? `Completed ${params.chapterTitle}`
        : `Studied ${params.chapterTitle} (${params.sectionLabel})`,
    subjectId: params.subjectId,
    chapterId: params.chapterId,
    timestamp: now,
  };

  const nextActivity = [
    activityItem,
    ...(existing.recentActivity ?? []).filter((a) => a.chapterId !== params.chapterId),
  ].slice(0, 12);

  const patch = {
    chapterProgress: nextProgress,
    lastStudied: {
      classLevel: params.classLevel,
      subjectId: params.subjectId,
      chapterId: params.chapterId,
      chapterTitle: params.chapterTitle,
      lastPosition: params.sectionLabel,
      updatedAt: now,
    },
    todayStudyDate: today,
    todayStudyMinutes: prevMinutes + addedMinutes,
    recentActivity: nextActivity,
    updatedAt: now,
  };

  await updateDoc(ref, patch);
  return { ...existing, ...patch };
}

export async function activateStudentSubscription(params: {
  uid: string;
  planId: "basic" | "pro" | "premium";
  billingCycle: "monthly" | "annual";
  sandboxMode: boolean;
  orderId: string;
  paymentId: string;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);
  const existing = snap.exists() ? (snap.data() as StudentProfile) : null;
  const now = new Date().toISOString();

  const subscription: SubscriptionRecord = {
    planId: params.planId,
    billingCycle: params.billingCycle,
    status: "active",
    sandboxMode: params.sandboxMode,
    razorpayOrderId: params.orderId,
    razorpayPaymentId: params.paymentId,
    startedAt: now,
  };

  const activityItem: ActivityRecord = {
    id: `sub-${Date.now()}`,
    type: "subscription_updated",
    title: `Activated ${params.planId.toUpperCase()} plan (${params.billingCycle}${
      params.sandboxMode ? " • Test Mode" : ""
    })`,
    timestamp: now,
  };

  await updateDoc(ref, {
    subscription,
    recentActivity: [activityItem, ...(existing?.recentActivity ?? [])].slice(0, 12),
    updatedAt: now,
  });
}

export async function cancelStudentSubscription(uid: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  const existing = snap.exists() ? (snap.data() as StudentProfile) : null;
  const now = new Date().toISOString();

  const subscription: SubscriptionRecord = {
    planId: "free",
    billingCycle: "monthly",
    status: "cancelled",
    sandboxMode: existing?.subscription?.sandboxMode ?? true,
    startedAt: now,
    cancelledAt: now,
  };

  const activityItem: ActivityRecord = {
    id: `sub-cancel-${Date.now()}`,
    type: "subscription_updated",
    title: "Switched back to Free plan (Subscription cancelled)",
    timestamp: now,
  };

  await updateDoc(ref, {
    subscription,
    recentActivity: [activityItem, ...(existing?.recentActivity ?? [])].slice(0, 12),
    updatedAt: now,
  });
}
