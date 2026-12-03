import { addDoc, collection, doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { LearningMemoryItem, TopicWeaknessRecord } from "@/lib/ai/learning-memory";
import type {
  ActivityRecord,
  ChapterProgressRecord,
  ChatSessionRecord,
  ClassOption,
  ParentalConsentRecord,
  QuizAttemptRecord,
  SavedItemRecord,
  StoredStudyPlan,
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
  academicSession: "2026-27",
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
  const today = getTodayDateString();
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
    todayStudyDate: today,
    aiUsageDate: today,
    aiMessagesToday: 0,
    chapterProgress: {},
    recentActivity: [],
    weaknesses: [],
    learningMemory: [],
    quizAttempts: [],
    savedItems: [],
    chatSessions: [],
    createdAt: now,
    updatedAt: now,
  };
}

function normalizeDailyCounters(data: StudentProfile): StudentProfile {
  const today = getTodayDateString();
  return {
    ...data,
    todayStudyDate: today,
    todayStudyMinutes: data.todayStudyDate === today ? data.todayStudyMinutes || 0 : 0,
    aiUsageDate: today,
    aiMessagesToday: data.aiUsageDate === today ? data.aiMessagesToday || 0 : 0,
  };
}

export async function getOrCreateStudentProfile(params: {
  uid: string;
  name: string;
  email: string;
  parentalConsent?: ParentalConsentRecord;
}): Promise<StudentProfile> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);

  if (snap.exists()) {
    return normalizeDailyCounters(snap.data() as StudentProfile);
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

  return normalizeDailyCounters(snap.data() as StudentProfile);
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

  const existing = normalizeDailyCounters(snap.data() as StudentProfile);
  const now = new Date().toISOString();
  const today = getTodayDateString();
  const addedMinutes = params.minutesToAdd ?? 0;

  const prevRecord = existing.chapterProgress?.[params.chapterId];
  const nextStatus = prevRecord?.status === "completed" ? "completed" : params.status;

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
    todayStudyMinutes: existing.todayStudyMinutes + addedMinutes,
    recentActivity: nextActivity,
    updatedAt: now,
  };

  await updateDoc(ref, patch);
  return { ...existing, ...patch };
}

export async function activateStudentSubscription(params: {
  uid: string;
  planId: "student_plus" | "board_exam_pass" | "annual_student" | "basic" | "pro" | "premium";
  billingCycle: "monthly" | "annual" | "seasonal_90d" | "forever";
  sandboxMode: boolean;
  orderId: string;
  paymentId: string;
  expiresAt?: string;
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
    expiresAt: params.expiresAt,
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

export async function saveTeacherSessionTurn(params: {
  uid: string;
  session: ChatSessionRecord;
  incrementAiUsage?: boolean;
  memoryItem?: LearningMemoryItem;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const existing = normalizeDailyCounters(snap.data() as StudentProfile);
  const now = new Date().toISOString();
  const today = getTodayDateString();

  const otherSessions = (existing.chatSessions ?? []).filter(
    (s) => s.id !== params.session.id
  );
  const nextSessions = [
    { ...params.session, messages: params.session.messages.slice(-40), updatedAt: now },
    ...otherSessions,
  ].slice(0, 20);

  const nextMemory = params.memoryItem
    ? [
        params.memoryItem,
        ...(existing.learningMemory ?? []).filter(
          (m) => m.chapterId !== params.memoryItem!.chapterId
        ),
      ].slice(0, 30)
    : existing.learningMemory ?? [];

  await updateDoc(ref, {
    chatSessions: nextSessions,
    learningMemory: nextMemory,
    aiUsageDate: today,
    aiMessagesToday:
      (existing.aiMessagesToday ?? 0) + (params.incrementAiUsage ? 1 : 0),
    updatedAt: now,
  });
}

export async function deleteChatSession(uid: string, sessionId: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = snap.data() as StudentProfile;

  await updateDoc(ref, {
    chatSessions: (existing.chatSessions ?? []).filter((s) => s.id !== sessionId),
    updatedAt: new Date().toISOString(),
  });
}

export async function saveStudentItem(uid: string, item: SavedItemRecord): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = snap.data() as StudentProfile;

  const nextItems = [item, ...(existing.savedItems ?? []).filter((i) => i.id !== item.id)].slice(
    0,
    50
  );

  await updateDoc(ref, {
    savedItems: nextItems,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteSavedItem(uid: string, itemId: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = snap.data() as StudentProfile;

  await updateDoc(ref, {
    savedItems: (existing.savedItems ?? []).filter((i) => i.id !== itemId),
    updatedAt: new Date().toISOString(),
  });
}

export async function recordQuizAttemptAndWeaknesses(params: {
  uid: string;
  attempt: QuizAttemptRecord;
  weaknesses: TopicWeaknessRecord[];
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", params.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = snap.data() as StudentProfile;
  const now = new Date().toISOString();

  const activityItem: ActivityRecord = {
    id: `quiz-${Date.now()}`,
    type: "quiz_completed",
    title: `${params.attempt.kind === "test" ? "Test" : "Practice"}: ${
      params.attempt.chapterTitle
    } (${params.attempt.correctCount}/${params.attempt.totalQuestions})`,
    subjectId: params.attempt.subjectId,
    chapterId: params.attempt.chapterId,
    timestamp: now,
  };

  await updateDoc(ref, {
    quizAttempts: [params.attempt, ...(existing.quizAttempts ?? [])].slice(0, 30),
    weaknesses: params.weaknesses,
    recentActivity: [activityItem, ...(existing.recentActivity ?? [])].slice(0, 12),
    updatedAt: now,
  });
}

export async function deleteWeaknessRecord(uid: string, weaknessId: string): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;
  const existing = snap.data() as StudentProfile;

  await updateDoc(ref, {
    weaknesses: (existing.weaknesses ?? []).filter((w) => w.id !== weaknessId),
    updatedAt: new Date().toISOString(),
  });
}

export async function saveStudentStudyPlan(
  uid: string,
  studyPlan: StoredStudyPlan
): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  const ref = doc(db, "users", uid);
  await updateDoc(ref, {
    studyPlan,
    updatedAt: new Date().toISOString(),
  });
}

export async function submitSupportOrFlagTicket(params: {
  userId: string;
  userEmail: string;
  kind: "flagged_ai_response" | "support_request";
  subject: string;
  details: string;
}): Promise<void> {
  const db = getFirebaseDb();
  if (!db) throw new Error("Database is not configured.");

  await addDoc(collection(db, "support_tickets"), {
    userId: params.userId,
    userEmail: params.userEmail,
    kind: params.kind,
    subject: params.subject,
    details: params.details,
    status: "open",
    createdAt: new Date().toISOString(),
  });
}
