import type { LanguageCode } from "@/config/brand";

export type BoardOption = "CBSE" | "State Board" | "Other";
export type ClassOption = "Class 9" | "Class 10";
export type SubjectId = "math" | "science" | "social-science" | "english" | "hindi";
export type LearningGoal =
  | "understand_concepts"
  | "prepare_exams"
  | "improve_weak_subjects"
  | "practice_questions"
  | "revise_chapters";
export type LearningLevel = "beginner" | "intermediate" | "advanced" | "assess_me";

export interface ParentalConsentRecord {
  isUnder18: boolean;
  guardianEmail?: string;
  consentGiven: boolean;
  consentedAt?: string;
}

export interface StudentPreferences {
  board: BoardOption;
  classLevel: ClassOption;
  language: LanguageCode;
  subjects: SubjectId[];
  goals: LearningGoal[];
  learningLevel: LearningLevel;
  dailyGoalMinutes: number;
  remindersEnabled: boolean;
}

export interface ChapterProgressRecord {
  chapterId: string;
  subjectId: SubjectId;
  classLevel: ClassOption;
  status: "not_started" | "in_progress" | "completed";
  lastSection?: string;
  minutesSpent: number;
  updatedAt: string;
}

export interface ActivityRecord {
  id: string;
  type:
    | "chapter_started"
    | "chapter_completed"
    | "onboarding_completed"
    | "subscription_updated";
  title: string;
  subjectId?: SubjectId;
  chapterId?: string;
  timestamp: string;
}

export interface SubscriptionRecord {
  planId: "free" | "basic" | "pro" | "premium";
  billingCycle: "monthly" | "annual";
  status: "active" | "cancelled";
  sandboxMode: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  startedAt: string;
  cancelledAt?: string;
}

export interface StudentProfile {
  uid: string;
  name: string;
  email: string;
  role: "student" | "admin";
  onboardingCompleted: boolean;
  parentalConsent: ParentalConsentRecord;
  preferences: StudentPreferences;
  subscription?: SubscriptionRecord;
  lastStudied?: {
    classLevel: ClassOption;
    subjectId: SubjectId;
    chapterId: string;
    chapterTitle: string;
    lastPosition: string;
    updatedAt: string;
  };
  todayStudyMinutes: number;
  todayStudyDate: string; // YYYY-MM-DD
  chapterProgress: Record<string, ChapterProgressRecord>;
  recentActivity: ActivityRecord[];
  createdAt: string;
  updatedAt: string;
}
