import type { LanguageCode } from "@/config/brand";
import type { LearningMemoryItem, TopicWeaknessRecord } from "@/lib/ai/learning-memory";
import type { StudyPlanTask } from "@/lib/planner/study-planner";

export type BoardOption = "CBSE" | "State Board" | "Other";
export type ClassOption = "Class 9" | "Class 10" | "Class 12";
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
  academicSession?: string;
  examTargetDate?: string;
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
    | "subscription_updated"
    | "quiz_completed"
    | "teacher_session";
  title: string;
  subjectId?: SubjectId;
  chapterId?: string;
  timestamp: string;
}

export interface SubscriptionRecord {
  planId:
    | "free"
    | "student_plus"
    | "board_exam_pass"
    | "annual_student"
    | "basic"
    | "pro"
    | "premium";
  billingCycle: "monthly" | "annual" | "seasonal_90d" | "forever";
  status: "active" | "cancelled" | "expired";
  sandboxMode: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  startedAt: string;
  expiresAt?: string;
  cancelledAt?: string;
}

export interface QuizAttemptRecord {
  id: string;
  kind: "practice" | "test";
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId?: string;
  chapterTitle: string;
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  totalQuestions: number;
  accuracyPct: number;
  createdAt: string;
}

export interface SavedItemRecord {
  id: string;
  kind: "explanation" | "question" | "note";
  subjectId: SubjectId;
  chapterId?: string;
  title: string;
  content: string;
  personalNote?: string;
  createdAt: string;
}

export interface StoredChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: string;
  sourceChapter?: string;
  helpful?: "up" | "down";
  timestamp: string;
}

export interface ChatSessionRecord {
  id: string;
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId: string;
  chapterTitle: string;
  messages: StoredChatMessage[];
  updatedAt: string;
}

export interface StoredStudyPlan {
  dailyMinutes: number;
  examDate: string;
  preferredSlot: "morning" | "afternoon" | "evening";
  difficultTopics: string[];
  tasks: StudyPlanTask[];
  updatedAt: string;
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
  todayStudyDate: string;
  aiUsageDate?: string;
  aiMessagesToday?: number;
  chapterProgress: Record<string, ChapterProgressRecord>;
  recentActivity: ActivityRecord[];
  weaknesses?: TopicWeaknessRecord[];
  learningMemory?: LearningMemoryItem[];
  quizAttempts?: QuizAttemptRecord[];
  savedItems?: SavedItemRecord[];
  chatSessions?: ChatSessionRecord[];
  studyPlan?: StoredStudyPlan;
  createdAt: string;
  updatedAt: string;
}
