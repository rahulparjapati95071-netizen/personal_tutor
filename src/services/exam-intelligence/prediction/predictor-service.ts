import { getAIProvider } from "@/lib/ai/ai-provider";
import { getActive2027Chapters, getExamSubjectById, SYLLABUS_VERSION_2027 } from "@/lib/exam-intelligence/curriculum-2027";
import { buildBaselinePredictionReport } from "@/lib/exam-intelligence/predictor-engine";
import type { CBSEQuestionType, ExamClassLevel, ExtractedPYQQuestion } from "@/lib/exam-intelligence/types";
import { getMlModelsEvaluationReport } from "../evaluation/backtest-reader";
import { buildConceptFeatureVectors } from "../feature-engineering/feature-builder";
import { getCleanQuestionsForChapter } from "../ingestion/ncert-document-registry";
import { scoreConceptWithModel } from "../models/ml-models";
import type {
  AcademicSessionId,
  NcertChapterAnalysisReport,
  NcertMedium,
  NcertPracticePrediction,
  TopicPriorityItem,
} from "../types";

export async function generateNcertChapterAnalysisReport(params: {
  classLevel: ExamClassLevel;
  academicSession?: AcademicSessionId;
  subjectId: string;
  chapterId: string;
  medium: NcertMedium;
  requestedCount?: number;
  useAiSynthesis?: boolean;
  modelOverrideId?: string;
}): Promise<NcertChapterAnalysisReport | null> {
  const subject = getExamSubjectById(params.subjectId);
  if (!subject || subject.classLevel !== params.classLevel) return null;

  const chapters = getActive2027Chapters(subject.id);
  const chapter = chapters.find((c) => c.id === params.chapterId) || chapters[0];
  if (!chapter) return null;

  const session: AcademicSessionId = params.academicSession ?? SYLLABUS_VERSION_2027;
  const mlReport = getMlModelsEvaluationReport();
  const activeModelId = params.modelOverrideId || mlReport.activeProductionModelId || "frequency_baseline";

  let chapterQuestions: ExtractedPYQQuestion[] = getCleanQuestionsForChapter(
    params.classLevel,
    subject.id,
    chapter.id
  );

  const missingDataWarnings: string[] = [];
  if (subject.id === "c10-math-basic" && chapterQuestions.length === 0) {
    chapterQuestions = getCleanQuestionsForChapter(
      params.classLevel,
      "c10-math-standard",
      chapter.id
    );
    if (chapterQuestions.length > 0) {
      missingDataWarnings.push(
        "Mathematics Basic dedicated archive has 0 isolated rows for this chapter; showing Mathematics Standard NCERT-aligned PYQ evidence."
      );
    }
  }

  const boardYearsCovered = Array.from(
    new Set(
      chapterQuestions
        .filter((q) => q.examType === "Main Board")
        .map((q) => q.year)
    )
  ).sort((a, b) => a - b);

  const sqpYearsCovered = Array.from(
    new Set(
      chapterQuestions
        .filter((q) => q.examType === "Official SQP")
        .map((q) => q.year)
    )
  ).sort((a, b) => a - b);

  if (boardYearsCovered.length < 3) {
    missingDataWarnings.push(
      `Only ${boardYearsCovered.length} distinct Main Board year(s) indexed for "${chapter.nameEn}" (${boardYearsCovered.join(", ") || "none"}). Predictions for sparse chapters are labeled Limited data / Experimental.`
    );
  }
  if (chapter.syllabusNote) {
    missingDataWarnings.push(`2026–27 Syllabus Revision: ${chapter.syllabusNote}`);
  }

  // Distributions
  const marksMap = new Map<number, number>();
  const typeMap = new Map<string, number>();
  const trendMap = new Map<number, { boardCount: number; sqpCount: number }>();

  for (const q of chapterQuestions) {
    marksMap.set(q.marks, (marksMap.get(q.marks) || 0) + 1);
    typeMap.set(q.questionType, (typeMap.get(q.questionType) || 0) + 1);
    const entry = trendMap.get(q.year) || { boardCount: 0, sqpCount: 0 };
    if (q.examType === "Main Board") entry.boardCount += 1;
    else if (q.examType === "Official SQP") entry.sqpCount += 1;
    trendMap.set(q.year, entry);
  }

  const marksDistribution = Array.from(marksMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([marks, count]) => ({ marks, count }));
  const questionTypeDistribution = Array.from(typeMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([type, count]) => ({ type, count }));
  const yearlyTrend = Array.from(trendMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([year, counts]) => ({ year, ...counts }));

  // Build feature vectors for chapter concepts + supplement unrepresented active 2026-27 topics
  const vectors = buildConceptFeatureVectors({
    questions: chapterQuestions,
    subjectId: subject.id,
    cutoffYear: 2027,
  });

  const maxOcc = Math.max(1, ...vectors.map((v) => v.historicalCount));
  const subjEvaluated = mlReport.subjectBreakdown.some((s) => s.subjectId === subject.id);

  const topicPriorities: TopicPriorityItem[] = vectors.map((fv) => {
    const score = scoreConceptWithModel({
      feature: fv,
      maxOccurrences: maxOcc,
      modelId: activeModelId,
    });
    const priority: TopicPriorityItem["priority"] =
      fv.yearsAppeared.length >= 3 || score >= 0.72
        ? "High"
        : fv.yearsAppeared.length >= 2 || score >= 0.52
          ? "Medium"
          : fv.historicalCount >= 1
            ? "Moderate"
            : "Low";

    const priorityLabel: TopicPriorityItem["priorityLabel"] =
      fv.yearsAppeared.length >= 3
        ? "High historical recurrence"
        : fv.yearsAppeared.length >= 2
          ? "Moderate historical recurrence"
          : fv.sqpAlignmentCount > 0
            ? "Recent sample-paper pattern"
            : "Important syllabus concept";

    const confidenceLabel: TopicPriorityItem["confidenceLabel"] =
      subjEvaluated && fv.yearsAppeared.length >= 2 && activeModelId !== "pytorch_neural_ranker"
        ? "Model validated"
        : fv.historicalCount >= 1
          ? "Limited data"
          : "Experimental";

    return {
      conceptId: fv.conceptId,
      topic: fv.topic,
      historicalAppearances: fv.historicalCount,
      yearsAppeared: fv.yearsAppeared,
      avgMarks: fv.avgMarks,
      dominantTypes: fv.dominantQuestionTypes,
      priority,
      priorityLabel,
      confidenceLabel,
      rankingScore: score,
      featureVector: fv,
    };
  });

  // Add active 2026-27 curriculum topics that have 0 PYQ rows yet so students don't miss syllabus topics
  const seenConceptIds = new Set(topicPriorities.map((t) => t.conceptId));
  for (const t of chapter.topics) {
    if (t.status === "removed_from_2026_27" || seenConceptIds.has(t.id)) continue;
    const syntheticVec = {
      conceptId: t.id,
      topic: params.medium === "Hindi" && t.nameHi ? t.nameHi : t.nameEn,
      chapterId: chapter.id,
      chapterName: chapter.nameEn,
      historicalCount: 0,
      yearsAppeared: [],
      timeSinceLastAppearance: 5,
      avgMarks: 3,
      maxMarks: 3,
      minMarks: 2,
      dominantQuestionTypes: ["Competency-Based"] as CBSEQuestionType[],
      competencyRatio: 0.5,
      sqpAlignmentCount: 0,
      recencyScore: 0.1,
      consecutiveStreak: 0,
      syllabusAligned2027: true,
      chapterImportanceWeight: (chapter.marksWeightageHint ?? 5) / 10,
    };
    topicPriorities.push({
      conceptId: t.id,
      topic: syntheticVec.topic,
      historicalAppearances: 0,
      yearsAppeared: [],
      avgMarks: 3,
      dominantTypes: ["Competency-Based"],
      priority: "Moderate",
      priorityLabel: "Important syllabus concept",
      confidenceLabel: "Experimental",
      rankingScore: 0.35,
      featureVector: syntheticVec,
    });
  }

  topicPriorities.sort((a, b) => b.rankingScore - a.rankingScore);

  // Use existing deterministic generator as structured fallback and enhance with Gemini when enabled
  const baseReport = buildBaselinePredictionReport({
    classLevel: params.classLevel,
    subjectId: subject.id === "c10-math-basic" && chapterQuestions.length > 0 ? "c10-math-standard" : subject.id,
    chapterId: chapter.id,
    medium: params.medium,
    requestedCount: params.requestedCount ?? 8,
  });

  let predictedPracticeQuestions: NcertPracticePrediction[] = baseReport.predictedQuestions.map(
    (pq, idx) => {
      const matchedTopic = topicPriorities.find((t) => t.conceptId === pq.inspiredByConceptId);
      const relatedIds = chapterQuestions
        .filter((q) => q.sharedConceptId === pq.inspiredByConceptId)
        .slice(0, 3)
        .map((q) => q.id);
      const difficulty: NcertPracticePrediction["difficulty"] =
        pq.questionType === "Competency-Based" || pq.questionType === "Case-Based"
          ? "Competency / HOTS"
          : pq.suggestedMarks >= 4
            ? "Competency / HOTS"
            : pq.suggestedMarks >= 2
              ? "Medium"
              : "Easy";

      const evidenceLabel: NcertPracticePrediction["evidenceLabel"] =
        (matchedTopic?.historicalAppearances ?? 0) >= 3
          ? "High historical priority"
          : matchedTopic?.confidenceLabel === "Experimental"
            ? "Experimental prediction"
            : "Recommended practice";

      return {
        id: `ncert-pred-${chapter.id}-${idx + 1}`,
        chapterId: chapter.id,
        chapterName: params.medium === "Hindi" && chapter.nameHi ? chapter.nameHi : chapter.nameEn,
        topic: pq.topic,
        questionText: pq.questionText,
        questionType: pq.questionType,
        suggestedMarks: pq.suggestedMarks,
        difficulty,
        recommendationReason: pq.historicalEvidence,
        supportingYears: pq.verifiedYears,
        relatedQuestionIds: relatedIds,
        modelVersion: activeModelId,
        evidenceLabel,
        answer: pq.answer,
        stepByStepExplanation: pq.stepByStepExplanation,
        medium: params.medium,
        officialDisclaimer: "AI-GENERATED PRACTICE QUESTION — NOT AN OFFICIAL CBSE QUESTION.",
      };
    }
  );

  const ai = getAIProvider();
  if (params.useAiSynthesis && ai.isConfigured()) {
    try {
      const topSummary = topicPriorities
        .slice(0, 6)
        .map(
          (t) =>
            `- ${t.topic} (appearances=${t.historicalAppearances}, years=[${t.yearsAppeared.join(",")}], avgMarks=${t.avgMarks}, priority=${t.priority})`
        )
        .join("\n");

      const aiRes = await ai.generate({
        systemPrompt: [
          `You are a CBSE Board Exam Practice Question Designer for ${params.classLevel} ${subject.name} (2026–27 syllabus).`,
          "Generate original competency & board-pattern practice questions grounded ONLY in the provided chapter topics.",
          "NEVER claim any question is guaranteed to appear in the exam.",
          params.medium === "Hindi"
            ? "Write all fields in clean Devanagari Hindi using NCERT terminology."
            : "Write in clear English CBSE examination style.",
          "Return ONLY a JSON array of objects: {topic, questionText, questionType, suggestedMarks, difficulty, recommendationReason, answer, stepByStepExplanation}.",
        ].join("\n"),
        messages: [
          {
            role: "user",
            content: `Chapter: ${chapter.nameEn}\nPriority Topics:\n${topSummary}\nGenerate ${Math.min(6, params.requestedCount ?? 6)} practice questions.`,
          },
        ],
        temperature: 0.35,
        maxOutputTokens: 2000,
      });

      const cleaned = aiRes.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const items = JSON.parse(cleaned) as Array<Partial<NcertPracticePrediction>>;
      if (Array.isArray(items) && items.length > 0) {
        predictedPracticeQuestions = predictedPracticeQuestions.map((base, idx) => {
          const gen = items[idx];
          if (!gen?.questionText) return base;
          return {
            ...base,
            topic: gen.topic || base.topic,
            questionText: gen.questionText,
            suggestedMarks:
              typeof gen.suggestedMarks === "number" && gen.suggestedMarks >= 1 && gen.suggestedMarks <= 6
                ? gen.suggestedMarks
                : base.suggestedMarks,
            recommendationReason: gen.recommendationReason || base.recommendationReason,
            answer: gen.answer || base.answer,
            stepByStepExplanation: gen.stepByStepExplanation || base.stepByStepExplanation,
          };
        });
      }
    } catch {
      // Gracefully preserve deterministic evidence-backed practice questions
    }
  }

  return {
    runId: `ncert-analysis-${Date.now()}`,
    classLevel: params.classLevel,
    academicSession: session,
    subjectId: subject.id,
    subjectName: subject.name,
    chapterId: chapter.id,
    chapterName: params.medium === "Hindi" && chapter.nameHi ? chapter.nameHi : chapter.nameEn,
    medium: params.medium,
    generatedAt: new Date().toISOString(),
    totalVerifiedQuestions: chapterQuestions.length,
    boardYearsCovered,
    sqpYearsCovered,
    missingDataWarnings,
    syllabusRelevanceNote:
      chapter.syllabusNote ||
      `Active in CBSE ${session} curriculum (${chapter.unitName}).`,
    marksDistribution,
    questionTypeDistribution,
    yearlyTrend,
    topicPriorities,
    topRecurringConcepts: baseReport.topRecurringConcepts,
    predictedPracticeQuestions,
    activeModelId,
    modelPerformance: mlReport,
    honestNotice:
      "Recommendations prioritize high historical recurrence and 2026–27 CBSE syllabus relevance for practice. They are statistical study guidance—not guarantees of upcoming CBSE exam questions.",
  };
}
