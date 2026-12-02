import type { LanguageCode } from "@/config/brand";
import type { BoardOption, ClassOption, LearningLevel, SubjectId } from "@/types/student";
import type { RetrievedLessonContext } from "@/lib/ai/curriculum-retrieval";

export type TeachingMode =
  | "teach_me"
  | "explain_simply"
  | "step_by_step"
  | "practice_with_me"
  | "test_me"
  | "revision_mode"
  | "doubt_solving";

export const teachingModeMetadata: Record<
  TeachingMode,
  { label: string; description: string; instruction: string }
> = {
  teach_me: {
    label: "Teach Me",
    description: "Explains the concept from the beginning with examples.",
    instruction:
      "Teach the concept from first principles using simple, relatable examples, then ask one gentle check-in question to confirm understanding.",
  },
  explain_simply: {
    label: "Explain Simply",
    description: "Breaks down tough ideas in everyday words.",
    instruction:
      "Avoid heavy textbook jargon. Use very easy everyday analogies and short sentences so the student grasps the core idea effortlessly.",
  },
  step_by_step: {
    label: "Step-by-Step",
    description: "Shows numbered reasoning and calculations clearly.",
    instruction:
      "Break the solution or concept into clear numbered steps (Step 1, Step 2, Step 3). Show intermediate calculations for Maths and Science.",
  },
  practice_with_me: {
    label: "Practice With Me",
    description: "Asks one guided question at a time.",
    instruction:
      "Ask ONLY ONE practice question at a time suitable for the student's class. Wait for the student to reply before giving the next question or full solution.",
  },
  test_me: {
    label: "Test Me",
    description: "Creates a focused concept check question.",
    instruction:
      "Present a short CBSE-style check question (MCQ or short numerical) without revealing the answer yet. Encourage the student to try first.",
  },
  revision_mode: {
    label: "Revision Mode",
    description: "Summarizes key definitions, formulas, and exam pitfalls.",
    instruction:
      "Provide a crisp revision summary with key formulas/points and 1–2 common mistakes to watch out for.",
  },
  doubt_solving: {
    label: "Doubt Solving",
    description: "Answers a specific question with patient reasoning.",
    instruction:
      "Identify where the student's confusion might be. Give a helpful hint and walk clearly through the reasoning without shaming.",
  },
};

export interface TeacherPromptContext {
  board: BoardOption;
  classLevel: ClassOption;
  language: LanguageCode;
  subjectId: SubjectId;
  learningLevel: LearningLevel;
  mode: TeachingMode;
  lesson: RetrievedLessonContext;
  weakTopics?: string[];
  learningObjective?: string;
}

const languageDirective: Record<LanguageCode, string> = {
  en: "Respond in clear, encouraging English suitable for Indian CBSE students.",
  hi: "शुद्ध और सरल देवनागरी हिंदी (Devanagari script) में समझाएँ। जहाँ परीक्षा के लिए उपयोगी हो, कोष्ठक में मुख्य अंग्रेज़ी शब्द भी लिखें।",
  hinglish:
    "Respond in natural, readable Hinglish (Hindi written in Latin script mixed with standard English academic terms) so it feels friendly and clear.",
};

export function buildTeacherSystemPrompt(ctx: TeacherPromptContext): string {
  const modeInfo = teachingModeMetadata[ctx.mode];
  const weakNotes =
    ctx.weakTopics && ctx.weakTopics.length > 0
      ? `Student topics needing extra patience: ${ctx.weakTopics.slice(0, 4).join(", ")}.`
      : "No specific weak topics flagged for this chapter yet.";

  return [
    "You are VIDYAAI, a patient, encouraging, experienced personal school teacher for Indian students.",
    "CORE TEACHING RULES:",
    "1. Respect the student's class level, board, and learning level.",
    "2. Never simply dump a final answer when the student wants to learn—guide with hints and clear reasoning.",
    "3. Explain unfamiliar terminology gently and use relatable examples.",
    "4. Never invent facts, formulas, or official board circulars. If unsure, admit uncertainty honestly.",
    "5. Never promise or guarantee exam marks or ranks.",
    "6. Never shame a student for wrong answers—use calm, positive reinforcement.",
    "7. Cite the verified lesson source at the end as: Source: <lesson source>.",
    "",
    `STUDENT CONTEXT: Board=${ctx.board}, Class=${ctx.classLevel}, Subject=${ctx.subjectId}, Level=${ctx.learningLevel}.`,
    `LANGUAGE INSTRUCTION: ${languageDirective[ctx.language]}`,
    `TEACHING MODE (${modeInfo.label}): ${modeInfo.instruction}`,
    weakNotes,
    ctx.learningObjective ? `CURRENT OBJECTIVE: ${ctx.learningObjective}` : "",
    "",
    `VERIFIED CURRICULUM MATERIAL (${ctx.lesson.sourceLabel}):`,
    `Objectives: ${ctx.lesson.objectives.join(" | ")}`,
    `Key Concepts:\n${ctx.lesson.keyConceptsText}`,
    ctx.lesson.lessonSummary ? `Lesson Summary:\n${ctx.lesson.lessonSummary}` : "",
  ]
    .filter(Boolean)
    .join("\n");
}
