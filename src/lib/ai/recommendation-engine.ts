import type { TopicWeaknessRecord } from "@/lib/ai/learning-memory";
import { getChapterById, getSubjectsForClass } from "@/content/curriculum";
import type { StudentProfile } from "@/types/student";

export interface StudyRecommendation {
  kind: "revision" | "practice" | "next_chapter";
  title: string;
  reason: string;
  href: string;
  source: "actual_performance" | "curriculum_sequence";
}

/**
 * Recommends the next best learning activity using actual performance data
 * rather than fabricated estimates.
 */
export function getNextBestRecommendation(
  profile: StudentProfile,
  weaknesses: TopicWeaknessRecord[]
): StudyRecommendation {
  const confirmed = weaknesses.find((w) => w.confidence === "confirmed_weakness");
  if (confirmed) {
    const entry = getChapterById(confirmed.chapterId);
    const chapterTitle = entry?.chapter.title.en ?? confirmed.topic;
    return {
      kind: "revision",
      title: `Practice ${confirmed.topic} (${chapterTitle})`,
      reason: `Based on ${confirmed.incorrectCount} missed out of ${confirmed.totalAttempts} attempts on this topic.`,
      href: `/practice?chapter=${encodeURIComponent(confirmed.chapterId)}`,
      source: "actual_performance",
    };
  }

  const possible = weaknesses.find((w) => w.confidence === "possible_weakness");
  if (possible) {
    return {
      kind: "practice",
      title: `Quick check on ${possible.topic}`,
      reason: `You had a small slip earlier (${possible.incorrectCount}/${possible.totalAttempts} missed). One short practice will lock it in.`,
      href: `/practice?chapter=${encodeURIComponent(possible.chapterId)}`,
      source: "actual_performance",
    };
  }

  const subjects = getSubjectsForClass(profile.preferences.classLevel);
  const preferred = subjects.filter((s) => profile.preferences.subjects.includes(s.id));
  const pool = preferred.length > 0 ? preferred : subjects;

  for (const subj of pool) {
    const nextCh = subj.chapters.find(
      (ch) => profile.chapterProgress?.[ch.id]?.status !== "completed"
    );
    if (nextCh) {
      return {
        kind: "next_chapter",
        title: `Study ${subj.title.en}: ${nextCh.title.en}`,
        reason: `Next uncompleted chapter in your ${profile.preferences.classLevel} curriculum.`,
        href: `/subjects/${subj.id}/${nextCh.id}`,
        source: "curriculum_sequence",
      };
    }
  }

  return {
    kind: "practice",
    title: "Take a Mixed Chapter Practice Quiz",
    reason: "Keep concepts fresh with a short 5-question review.",
    href: "/practice",
    source: "curriculum_sequence",
  };
}
