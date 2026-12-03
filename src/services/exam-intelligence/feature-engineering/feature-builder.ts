import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import type { CBSEQuestionType, ExtractedPYQQuestion } from "@/lib/exam-intelligence/types";
import type { ConceptMLFeatureVector } from "../types";

/**
 * Leakage-free feature engineering for each CBSE concept/topic.
 * Strictly uses records with year < cutoffYear when evaluating historical folds.
 */
export function buildConceptFeatureVectors(params: {
  questions: ExtractedPYQQuestion[];
  subjectId: string;
  cutoffYear?: number;
}): ConceptMLFeatureVector[] {
  const cutoff = params.cutoffYear ?? 2027;
  const subject = getExamSubjectById(params.subjectId);

  const filtered = params.questions.filter(
    (q) => q.syllabusAligned2027 && q.year < cutoff
  );

  const byConcept = new Map<string, ExtractedPYQQuestion[]>();
  for (const q of filtered) {
    const arr = byConcept.get(q.sharedConceptId) || [];
    arr.push(q);
    byConcept.set(q.sharedConceptId, arr);
  }

  const vectors: ConceptMLFeatureVector[] = [];

  for (const [conceptId, items] of byConcept.entries()) {
    const boardYears = Array.from(
      new Set(items.filter((q) => q.examType === "Main Board").map((q) => q.year))
    ).sort((a, b) => a - b);
    const sqpYears = Array.from(
      new Set(items.filter((q) => q.examType === "Official SQP").map((q) => q.year))
    ).sort((a, b) => a - b);
    const allYears = Array.from(new Set(items.map((q) => q.year))).sort((a, b) => a - b);

    let recencyScore = 0;
    for (const yr of boardYears) {
      recencyScore += Math.exp(-0.28 * Math.max(0, cutoff - yr));
    }
    for (const yr of sqpYears) {
      recencyScore += 0.45 * Math.exp(-0.25 * Math.max(0, cutoff - yr));
    }

    let consecutiveStreak = 0;
    if (boardYears.length > 0) {
      consecutiveStreak = 1;
      for (let i = boardYears.length - 1; i > 0; i--) {
        if (boardYears[i] - boardYears[i - 1] === 1) {
          consecutiveStreak += 1;
        } else {
          break;
        }
      }
    }

    const marksArr = items.map((q) => q.marks);
    const avgMarks = marksArr.reduce((s, m) => s + m, 0) / Math.max(1, marksArr.length);
    const maxMarks = Math.max(...marksArr);
    const minMarks = Math.min(...marksArr);

    const typeCounts = new Map<CBSEQuestionType, number>();
    let compCount = 0;
    for (const q of items) {
      typeCounts.set(q.questionType, (typeCounts.get(q.questionType) || 0) + 1);
      if (
        q.questionType === "Competency-Based" ||
        q.questionType === "Case-Based" ||
        q.questionType === "Assertion-Reason"
      ) {
        compCount += 1;
      }
    }
    const dominantQuestionTypes = Array.from(typeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([t]) => t);

    const lastYr = allYears.length > 0 ? allYears[allYears.length - 1] : cutoff - 5;
    const chDef = subject?.chapters.find((c) => c.id === items[0]?.chapterId);
    const chapterImportanceWeight = chDef?.marksWeightageHint
      ? Number((chDef.marksWeightageHint / 10).toFixed(2))
      : 0.5;

    const uniqueOcc = new Set(items.map((q) => `${q.year}:${q.examType}`)).size;

    vectors.push({
      conceptId,
      topic: items[0]?.topic || conceptId,
      chapterId: items[0]?.chapterId || "",
      chapterName: items[0]?.chapter || "",
      historicalCount: uniqueOcc,
      yearsAppeared: allYears,
      timeSinceLastAppearance: Math.max(1, cutoff - lastYr),
      avgMarks: Number(avgMarks.toFixed(1)),
      maxMarks,
      minMarks,
      dominantQuestionTypes,
      competencyRatio: Number((compCount / Math.max(1, items.length)).toFixed(2)),
      sqpAlignmentCount: sqpYears.length,
      recencyScore: Number(recencyScore.toFixed(3)),
      consecutiveStreak,
      syllabusAligned2027: items.some((q) => q.syllabusAligned2027),
      chapterImportanceWeight,
    });
  }

  return vectors;
}
