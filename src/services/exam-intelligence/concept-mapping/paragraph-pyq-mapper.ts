import { getExamSubjectById } from "@/lib/exam-intelligence/curriculum-2027";
import type { ExamClassLevel, ExtractedPYQQuestion } from "@/lib/exam-intelligence/types";
import { computeBilingualSemanticSimilarity } from "../embeddings/semantic-encoder";
import { getCleanQuestionsForSubject } from "../ingestion/ncert-document-registry";
import type {
  MappingVerificationStatus,
  NcertParagraph,
  ParagraphQuestionMapping,
} from "../types";

export interface MapParagraphParams {
  paragraph: NcertParagraph;
  classLevel: ExamClassLevel;
  subjectId: string;
  chapterId: string;
  maxResults?: number;
  rejectedQuestionIds?: Set<string>;
  approvedQuestionIds?: Set<string>;
}

/**
 * Core Paragraph-to-PYQ Mapping Engine.
 * Combines concept alignment, bilingual EN<->HI semantic embeddings,
 * cross-lingual bridge tokens, and keyword matching.
 * Never fabricates PYQs and explicitly labels mapping verification status.
 */
export function mapParagraphToHistoricalQuestions(params: MapParagraphParams): {
  mappings: ParagraphQuestionMapping[];
  matchedConcepts: Array<{
    conceptId: string;
    topicName: string;
    topicNameHi?: string;
    historicalCount: number;
    yearsAppeared: number[];
  }>;
} {
  const { paragraph, classLevel, subjectId, chapterId } = params;
  const maxResults = params.maxResults ?? 15;

  const subject = getExamSubjectById(subjectId);
  const chapter = subject?.chapters.find((c) => c.id === chapterId);
  const cleanSubjectQuestions = getCleanQuestionsForSubject(classLevel, subjectId);

  // Also include cross-subject math alias if Math Basic queries Math Standard PYQs
  let candidatePool: ExtractedPYQQuestion[] = cleanSubjectQuestions;
  if (subjectId === "c10-math-basic" && candidatePool.length < 20) {
    candidatePool = [
      ...candidatePool,
      ...getCleanQuestionsForSubject(classLevel, "c10-math-standard"),
    ];
  }

  const paragraphConcepts = new Set(paragraph.associatedConcepts);
  const queryText = `${paragraph.sectionTitle} ${paragraph.textContent} ${paragraph.formulaDisplay || ""}`;

  const scored: ParagraphQuestionMapping[] = [];

  for (const q of candidatePool) {
    if (params.rejectedQuestionIds?.has(q.id)) continue;

    const sameChapter = q.chapterId === chapterId;
    const exactConcept = paragraphConcepts.has(q.sharedConceptId);
    const sem = computeBilingualSemanticSimilarity(
      queryText,
      `${q.topic} ${q.questionText}`
    );

    // Check topic keyword matches from curriculum
    const matchedTopicDef = chapter?.topics.find((t) => t.id === q.sharedConceptId);
    const kwHits = matchedTopicDef
      ? matchedTopicDef.keywords.filter((kw) =>
          `${paragraph.textContent} ${q.questionText}`.toLowerCase().includes(kw.toLowerCase())
        )
      : [];

    let score = sem.cosineScore * 0.55;
    if (exactConcept) score += 0.34;
    if (sameChapter) score += 0.14;
    if (sem.sharedBridgeConcepts.length > 0) score += 0.18;
    if (kwHits.length > 0) score += Math.min(0.15, kwHits.length * 0.05);

    score = Math.min(0.99, Number(score.toFixed(3)));

    // Threshold: must either match concept+chapter OR clear strong semantic similarity
    const passesThreshold =
      (exactConcept && (sem.cosineScore >= 0.12 || sem.sharedTokens.length > 0 || kwHits.length > 0)) ||
      (sameChapter && score >= 0.34) ||
      score >= 0.46;

    if (!passesThreshold) continue;

    const crossLingual = q.medium !== paragraph.language;
    let method: ParagraphQuestionMapping["mappingMethod"] = "semantic_embedding";
    if (exactConcept && (sem.cosineScore >= 0.2 || kwHits.length > 0)) {
      method = "exact_concept_and_semantic";
    } else if (crossLingual && sem.sharedBridgeConcepts.length > 0) {
      method = "bilingual_cross_lingual";
    } else if (kwHits.length > 0) {
      method = "keyword_and_topic";
    }

    let verificationStatus: MappingVerificationStatus = "ai_suggested";
    if (params.approvedQuestionIds?.has(q.id)) {
      verificationStatus = "verified";
    } else if (
      exactConcept &&
      q.sourceVerification === "official_cbse_verified" &&
      !q.needsManualReview &&
      score >= 0.48
    ) {
      verificationStatus = "verified";
    } else if (q.needsManualReview || score < 0.36) {
      verificationStatus = "needs_review";
    }

    const reasonParts: string[] = [];
    if (exactConcept) reasonParts.push(`Direct NCERT concept match (${q.topic})`);
    if (sem.sharedBridgeConcepts.length > 0) {
      reasonParts.push(
        `Cross-lingual concept bridge: ${sem.sharedBridgeConcepts.join(", ")}`
      );
    }
    if (kwHits.length > 0) reasonParts.push(`Keywords: ${kwHits.slice(0, 3).join(", ")}`);
    if (sem.sharedTokens.length > 0 && reasonParts.length === 0) {
      reasonParts.push(`Semantic overlap (${sem.sharedTokens.slice(0, 3).join(", ")})`);
    }
    if (crossLingual) {
      reasonParts.push(`Discovered across ${paragraph.language} ↔ ${q.medium} medium`);
    }

    scored.push({
      mappingId: `${paragraph.paragraphId}::${q.id}`,
      paragraphId: paragraph.paragraphId,
      conceptId: q.sharedConceptId,
      question: q,
      mappingScore: score,
      matchExplanation:
        reasonParts.join(" • ") || "Matched via chapter & semantic similarity.",
      mappingMethod: method,
      verificationStatus,
      crossLingual,
      originalLanguage: q.medium,
    });
  }

  // Sort: verified first, then score & year recency
  scored.sort((a, b) => {
    const rank = (s: MappingVerificationStatus) =>
      s === "verified" ? 3 : s === "ai_suggested" ? 2 : 1;
    const rDiff = rank(b.verificationStatus) - rank(a.verificationStatus);
    if (rDiff !== 0) return rDiff;
    if (Math.abs(b.mappingScore - a.mappingScore) > 0.05) {
      return b.mappingScore - a.mappingScore;
    }
    return b.question.year - a.question.year;
  });

  const topMappings = scored.slice(0, maxResults);

  // Build matched concept summary from chapter catalog + mapped questions
  const conceptAgg = new Map<
    string,
    { topicName: string; topicNameHi?: string; years: Set<number>; count: number }
  >();

  for (const cid of paragraph.associatedConcepts) {
    const tDef = chapter?.topics.find((t) => t.id === cid);
    if (tDef) {
      conceptAgg.set(cid, {
        topicName: tDef.nameEn,
        topicNameHi: tDef.nameHi,
        years: new Set(),
        count: 0,
      });
    }
  }

  for (const m of topMappings) {
    const existing = conceptAgg.get(m.conceptId) || {
      topicName: m.question.topic,
      topicNameHi: chapter?.topics.find((t) => t.id === m.conceptId)?.nameHi,
      years: new Set<number>(),
      count: 0,
    };
    existing.count += 1;
    existing.years.add(m.question.year);
    conceptAgg.set(m.conceptId, existing);
  }

  const matchedConcepts = Array.from(conceptAgg.entries()).map(([conceptId, info]) => ({
    conceptId,
    topicName: info.topicName,
    topicNameHi: info.topicNameHi,
    historicalCount: info.count,
    yearsAppeared: Array.from(info.years).sort((a, b) => a - b),
  }));

  return {
    mappings: topMappings,
    matchedConcepts,
  };
}
