import resourcesData from "@/data/exam-intelligence/resources.json";
import questionsData from "@/data/exam-intelligence/questions.json";
import coverageData from "@/data/exam-intelligence/coverage.json";
import type {
  CBSEQuestionType,
  ExamClassLevel,
  ExamResourceRecord,
  ExtractedPYQQuestion,
  ResourceCoverageSummary,
} from "./types";

const RESOURCES = resourcesData as ExamResourceRecord[];
const QUESTIONS = questionsData as ExtractedPYQQuestion[];
const COVERAGE = coverageData as ResourceCoverageSummary[];

export function getAllIndexedResources(): ExamResourceRecord[] {
  return RESOURCES;
}

export function getResourcesForSubject(params: {
  classLevel: ExamClassLevel;
  subjectId: string;
  medium?: "English" | "Hindi";
}): ExamResourceRecord[] {
  return RESOURCES.filter((r) => {
    if (r.classLevel !== params.classLevel) return false;
    if (r.subjectId !== params.subjectId) return false;
    if (params.medium && r.medium !== "Bilingual" && r.medium !== params.medium) {
      return false;
    }
    return true;
  }).sort((a, b) => b.examinationYear - a.examinationYear);
}

export function getResourceById(documentId: string): ExamResourceRecord | undefined {
  return RESOURCES.find((r) => r.documentId === documentId);
}

export function getCoverageForSubject(subjectId: string): ResourceCoverageSummary | undefined {
  return COVERAGE.find((c) => c.subjectId === subjectId);
}

export function getAllQuestions(): ExtractedPYQQuestion[] {
  return QUESTIONS;
}

export function getQuestionsForDocument(documentId: string): ExtractedPYQQuestion[] {
  return QUESTIONS.filter((q) => q.sourceDocumentId === documentId).sort((a, b) => {
    const na = parseInt(a.questionNumber.replace(/\D/g, ""), 10) || 0;
    const nb = parseInt(b.questionNumber.replace(/\D/g, ""), 10) || 0;
    return na - nb;
  });
}

export function queryChapterQuestions(params: {
  classLevel: ExamClassLevel;
  subjectId: string;
  chapterId?: string;
  medium?: "English" | "Hindi";
  marks?: number;
  questionType?: CBSEQuestionType;
  year?: number;
  examType?: string;
  search?: string;
}): ExtractedPYQQuestion[] {
  const q = params.search?.trim().toLowerCase() || "";
  return QUESTIONS.filter((item) => {
    if (item.classLevel !== params.classLevel) return false;
    if (item.subjectId !== params.subjectId) return false;
    if (params.chapterId && item.chapterId !== params.chapterId) return false;
    if (params.medium && item.medium !== params.medium) return false;
    if (params.marks !== undefined && item.marks !== params.marks) return false;
    if (params.questionType && item.questionType !== params.questionType) return false;
    if (params.year !== undefined && item.year !== params.year) return false;
    if (params.examType && item.examType !== params.examType) return false;
    if (q) {
      const hay = `${item.questionText} ${item.chapter} ${item.topic} ${item.questionNumber}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }).sort((a, b) => b.year - a.year);
}

function tokenizeForSimilarity(text: string): Set<string> {
  const stop = new Set([
    "the",
    "and",
    "for",
    "that",
    "with",
    "this",
    "from",
    "which",
    "what",
    "when",
    "where",
    "following",
    "write",
    "explain",
    "define",
    "find",
    "given",
    "calculate",
    "state",
    "show",
  ]);
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !stop.has(w));
  return new Set(tokens);
}

export function jaccardSimilarity(a: string, b: string): number {
  const sa = tokenizeForSimilarity(a);
  const sb = tokenizeForSimilarity(b);
  if (sa.size === 0 || sb.size === 0) return 0;
  let inter = 0;
  for (const t of sa) {
    if (sb.has(t)) inter += 1;
  }
  const union = sa.size + sb.size - inter;
  return union > 0 ? inter / union : 0;
}

export interface RepeatedQuestionCluster {
  clusterId: string;
  similarityKind: "exact_repeat" | "changed_wording" | "repeated_concept";
  conceptId: string;
  topic: string;
  confidence: number;
  questions: ExtractedPYQQuestion[];
  distinctYears: number[];
}

/**
 * Finds related or semantically similar questions in the same subject.
 * Never classifies two questions as exact repeats solely because they share a chapter.
 */
export function findRelatedQuestions(
  target: ExtractedPYQQuestion,
  maxItems = 5
): Array<{ question: ExtractedPYQQuestion; similarity: number; relationship: string }> {
  const candidates = QUESTIONS.filter(
    (q) =>
      q.id !== target.id &&
      q.classLevel === target.classLevel &&
      q.subjectId === target.subjectId
  );

  const scored = candidates
    .map((q) => {
      const textSim = jaccardSimilarity(target.questionText, q.questionText);
      const sameConcept = q.sharedConceptId === target.sharedConceptId;
      const score = textSim + (sameConcept ? 0.28 : 0);
      const relationship =
        textSim >= 0.72
          ? "Near-exact repeat"
          : textSim >= 0.38
            ? "Similar wording / skill"
            : sameConcept
              ? "Same core concept"
              : "Related chapter question";
      return { question: q, similarity: Number(score.toFixed(2)), relationship };
    })
    .filter((x) => x.similarity >= 0.25)
    .sort((a, b) => b.similarity - a.similarity);

  return scored.slice(0, maxItems);
}

/**
 * Analyzes repeated question patterns across a chapter's questions using token Jaccard + sharedConceptId.
 */
export function analyzeChapterRepeats(
  questions: ExtractedPYQQuestion[]
): RepeatedQuestionCluster[] {
  const clusters: RepeatedQuestionCluster[] = [];
  const used = new Set<string>();

  // First detect high-similarity textual repeats across distinct years
  for (let i = 0; i < questions.length; i++) {
    const q1 = questions[i];
    if (used.has(q1.id)) continue;
    const matches: ExtractedPYQQuestion[] = [q1];
    let maxSim = 0;

    for (let j = i + 1; j < questions.length; j++) {
      const q2 = questions[j];
      if (used.has(q2.id)) continue;
      if (q2.year === q1.year && q2.medium === q1.medium && q2.examType === q1.examType) {
        continue;
      }
      const sim = jaccardSimilarity(q1.questionText, q2.questionText);
      if (sim >= 0.36) {
        matches.push(q2);
        maxSim = Math.max(maxSim, sim);
      }
    }

    if (matches.length >= 2) {
      for (const m of matches) used.add(m.id);
      const yrs = Array.from(new Set(matches.map((m) => m.year))).sort((a, b) => a - b);
      clusters.push({
        clusterId: `rep-${q1.id}`,
        similarityKind: maxSim >= 0.72 ? "exact_repeat" : "changed_wording",
        conceptId: q1.sharedConceptId,
        topic: q1.topic,
        confidence: Number(Math.min(0.98, maxSim).toFixed(2)),
        questions: matches,
        distinctYears: yrs,
      });
    }
  }

  // Group remaining multi-year same-concept occurrences (excluding translated duplicates in same year)
  const byConcept = new Map<string, ExtractedPYQQuestion[]>();
  for (const q of questions) {
    if (used.has(q.id)) continue;
    const list = byConcept.get(q.sharedConceptId) || [];
    list.push(q);
    byConcept.set(q.sharedConceptId, list);
  }

  for (const [conceptId, list] of byConcept.entries()) {
    const distinctYears = Array.from(new Set(list.map((q) => q.year))).sort((a, b) => a - b);
    if (distinctYears.length >= 2) {
      clusters.push({
        clusterId: `concept-${conceptId}`,
        similarityKind: "repeated_concept",
        conceptId,
        topic: list[0]?.topic || conceptId,
        confidence: 0.75,
        questions: list,
        distinctYears,
      });
    }
  }

  return clusters.sort((a, b) => b.distinctYears.length - a.distinctYears.length);
}
