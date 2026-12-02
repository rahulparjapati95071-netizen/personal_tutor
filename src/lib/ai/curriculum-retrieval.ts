import { getChapterById, getSubjectById } from "@/content/curriculum";
import type { ClassOption, SubjectId } from "@/types/student";

export interface RetrievedLessonContext {
  sourceLabel: string;
  chapterTitle: string;
  objectives: string[];
  keyConceptsText: string;
  lessonSummary: string;
  revisionNotes: string[];
}

/**
 * Retrieves concise, relevant curriculum context for the active lesson
 * rather than sending unnecessary student history to the AI provider.
 */
export function retrieveCurriculumContext(params: {
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId?: string;
}): RetrievedLessonContext {
  if (params.chapterId) {
    const match = getChapterById(params.chapterId);
    if (match) {
      const { subject, chapter } = match;
      return {
        sourceLabel: `${subject.classLevel} ${subject.title.en} — Chapter ${chapter.number}: ${chapter.title.en} (${subject.academicYear})`,
        chapterTitle: chapter.title.en,
        objectives: chapter.objectives,
        keyConceptsText: chapter.keyConcepts
          .map((kc) => `- ${kc.term}: ${kc.summary}`)
          .join("\n"),
        lessonSummary: chapter.detailedLesson.slice(0, 3).join("\n"),
        revisionNotes: chapter.revisionNotes,
      };
    }
  }

  const subject = getSubjectById(params.classLevel, params.subjectId);
  if (subject && subject.chapters[0]) {
    const ch = subject.chapters[0];
    return {
      sourceLabel: `${subject.classLevel} ${subject.title.en} — Chapter ${ch.number}: ${ch.title.en} (${subject.academicYear})`,
      chapterTitle: ch.title.en,
      objectives: ch.objectives,
      keyConceptsText: ch.keyConcepts
        .map((kc) => `- ${kc.term}: ${kc.summary}`)
        .join("\n"),
      lessonSummary: ch.detailedLesson.slice(0, 2).join("\n"),
      revisionNotes: ch.revisionNotes,
    };
  }

  return {
    sourceLabel: `${params.classLevel} ${params.subjectId} (General Curriculum Scope)`,
    chapterTitle: "General Topic",
    objectives: ["Build conceptual clarity step by step."],
    keyConceptsText: "Focus on core principles aligned to CBSE Class 9 & 10.",
    lessonSummary: "",
    revisionNotes: [],
  };
}
