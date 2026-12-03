import { describe, expect, it } from "vitest";
import {
  buildConceptFeatureVectors,
  computeBilingualSemanticSimilarity,
  explainParagraphToQuestionsRelationship,
  findParagraphById,
  generateNcertChapterAnalysisReport,
  getCleanQuestionsForChapter,
  getMlModelsEvaluationReport,
  getNcertChapterContent,
  getNcertChaptersForSelection,
  getNcertClasses,
  getNcertSubjects,
  getPyqHygieneAuditSummary,
  isNoisyOrGarbledPyqText,
  isOfficialHindiNcertAvailable,
  mapParagraphToHistoricalQuestions,
  scoreConceptWithModel,
  segmentPdfPageIntoParagraphs,
} from "../index";

describe("NCERT Intelligence — Curriculum, Medium & Document Registry", () => {
  it("separates Class 10 and Class 12 catalogs cleanly", () => {
    const classes = getNcertClasses();
    expect(classes).toEqual(["Class 10", "Class 12"]);

    const c10 = getNcertSubjects("Class 10");
    const c12 = getNcertSubjects("Class 12");
    expect(c10.some((s) => s.id === "c10-math-standard")).toBe(true);
    expect(c10.some((s) => s.id === "c10-science")).toBe(true);
    expect(c12.some((s) => s.id === "c12-physics")).toBe(true);
    expect(c12.some((s) => s.id === "c12-accountancy")).toBe(true);
    expect(c10.every((s) => s.classLevel === "Class 10")).toBe(true);
    expect(c12.every((s) => s.classLevel === "Class 12")).toBe(true);
  });

  it("returns explicit unavailability message instead of fabricated Hindi content when official Hindi edition is absent", () => {
    const itCheck = isOfficialHindiNcertAvailable("c10-it");
    expect(itCheck.available).toBe(false);
    expect(itCheck.reason).toContain("Official NCERT Hindi");

    const chapters = getNcertChaptersForSelection({
      classLevel: "Class 10",
      subjectId: "c10-it",
      medium: "Hindi",
    });
    expect(chapters.hindiNotice).toBeTruthy();

    const content = getNcertChapterContent({
      classLevel: "Class 10",
      subjectId: "c10-it",
      chapterId: chapters.chapters[0].chapter.id,
      medium: "Hindi",
    });
    expect(content?.hindiEditionAvailable).toBe(false);
    expect(content?.paragraphs.length).toBe(0);
  });
});

describe("NCERT Interactive Reader — Paragraphs, Coordinates & Highlights", () => {
  it("loads Class 10 Mathematics Standard Real Numbers with verified highlights and stable IDs", () => {
    const content = getNcertChapterContent({
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      chapterId: "c10-math-ch1",
      medium: "English",
    });
    expect(content).not.toBeNull();
    expect(content!.paragraphs.length).toBeGreaterThanOrEqual(3);
    expect(content!.document.officialSourceUrl).toContain("ncert.nic.in");

    // Not every paragraph is blindly highlighted (intro has no highlight)
    const unhighlighted = content!.paragraphs.filter((p) => !p.highlight);
    const highlighted = content!.paragraphs.filter((p) => Boolean(p.highlight));
    expect(unhighlighted.length).toBeGreaterThanOrEqual(1);
    expect(highlighted.length).toBeGreaterThanOrEqual(2);

    // Paragraph lookup resolves by ID
    const firstHighlighted = highlighted[0];
    const resolved = findParagraphById(firstHighlighted.paragraphId);
    expect(resolved?.paragraph.paragraphId).toBe(firstHighlighted.paragraphId);
  });

  it("segments PDF.js text chunks into real paragraphs with normalized bounding rectangles", () => {
    const paras = segmentPdfPageIntoParagraphs({
      chapterId: "c10-math-ch6",
      pageNumber: 2,
      chunks: [
        { str: "Theorem 6.1: If a line is drawn parallel to one side", x: 0.08, y: 0.2, width: 0.4, height: 0.015 },
        { str: "of a triangle to intersect the other two sides", x: 0.08, y: 0.22, width: 0.35, height: 0.015 },
        { str: "then they are divided in the same ratio.", x: 0.08, y: 0.24, width: 0.32, height: 0.015 },
      ],
      topicKeywords: [{ conceptId: "c10-m6-bpt", keywords: ["parallel", "ratio", "triangle"] }],
    });
    expect(paras.length).toBe(1);
    expect(paras[0].associatedConcepts).toContain("c10-m6-bpt");
    expect(paras[0].boundingRect.x).toBeGreaterThanOrEqual(0);
    expect(paras[0].boundingRect.y).toBeGreaterThanOrEqual(0);
  });
});

describe("PYQ Hygiene & Bilingual Paragraph-to-PYQ Semantic Mapping", () => {
  it("flags legacy PUA garbled text and cover instructions accurately", () => {
    expect(isNoisyOrGarbledPyqText("   2kx2").noisy).toBe(true);
    expect(
      isNoisyOrGarbledPyqText("From 10.15 a.m. to 10.30 a.m., the candidates will read the question paper only.").noisy
    ).toBe(true);
    expect(
      isNoisyOrGarbledPyqText("Prove that √5 is an irrational number given that √5 cannot be written as p/q.").noisy
    ).toBe(false);

    const audit = getPyqHygieneAuditSummary();
    expect(audit.cleanCount).toBeGreaterThan(2500);
    expect(audit.noisyOrGarbledCount).toBeGreaterThan(100);
  });

  it("maps clicked English and Hindi NCERT paragraphs to historical CBSE PYQs including cross-lingual matches", async () => {
    const enContent = getNcertChapterContent({
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      chapterId: "c10-math-ch1",
      medium: "English",
    })!;
    const ftaPara = enContent.paragraphs.find((p) => p.associatedConcepts.includes("c10-m1-fta"))!;
    const enMap = mapParagraphToHistoricalQuestions({
      paragraph: ftaPara,
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      chapterId: "c10-math-ch1",
    });
    expect(enMap.mappings.length).toBeGreaterThan(0);
    expect(enMap.mappings[0].question.year).toBeGreaterThanOrEqual(2020);

    // Hindi paragraph discovers related English PYQs via bilingual concept bridge & concept ID
    const hiContent = getNcertChapterContent({
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      chapterId: "c10-math-ch1",
      medium: "Hindi",
    })!;
    const hiPara = hiContent.paragraphs.find((p) => p.associatedConcepts.includes("c10-m1-irrat"))!;
    const hiMap = mapParagraphToHistoricalQuestions({
      paragraph: hiPara,
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      chapterId: "c10-math-ch1",
    });
    expect(hiMap.mappings.length).toBeGreaterThan(0);
    expect(hiMap.mappings.some((m) => m.crossLingual)).toBe(true);

    const sem = computeBilingualSemanticSimilarity(
      "प्रमेय: किसी द्विघात समीकरण का विविक्तकर और मूलों की प्रकृति",
      "Find the discriminant of the quadratic equation and nature of real roots"
    );
    expect(sem.sharedBridgeConcepts).toContain("quadratic_equations");
    expect(sem.cosineScore).toBeGreaterThan(0.2);

    const rel = await explainParagraphToQuestionsRelationship({
      paragraph: ftaPara,
      chapterName: "Real Numbers",
      subjectName: "Mathematics Standard",
      mappings: enMap.mappings.slice(0, 3),
      useAi: false,
    });
    expect(rel.explanation.length).toBeGreaterThan(20);
    expect(rel.source).toBe("evidence_synthesizer");
  });
});

describe("ML Feature Engineering, Chronological Backtest & Honest Prediction Engine", () => {
  it("builds leakage-free feature vectors respecting cutoffYear", () => {
    const cleanQs = getCleanQuestionsForChapter("Class 10", "c10-science", "c10-sci-ch9");
    const vecsPre2025 = buildConceptFeatureVectors({
      questions: cleanQs,
      subjectId: "c10-science",
      cutoffYear: 2025,
    });
    for (const v of vecsPre2025) {
      expect(v.yearsAppeared.every((y) => y < 2025)).toBe(true);
    }

    if (vecsPre2025[0]) {
      const score = scoreConceptWithModel({
        feature: vecsPre2025[0],
        maxOccurrences: 5,
        modelId: "recency_logreg",
      });
      expect(score).toBeGreaterThan(0);
      expect(score).toBeLessThanOrEqual(1);
    }
  });

  it("loads verified chronological ML + PyTorch backtesting metrics and generates honest chapter predictions", async () => {
    const mlReport = getMlModelsEvaluationReport();
    expect(mlReport.cleanQuestionsUsed).toBeGreaterThan(2500);
    expect(mlReport.models.length).toBe(4);
    expect(mlReport.models.some((m) => m.modelId === "pytorch_neural_ranker")).toBe(true);

    const report = await generateNcertChapterAnalysisReport({
      classLevel: "Class 12",
      subjectId: "c12-physics",
      chapterId: "c12-phy-ch1",
      medium: "English",
      useAiSynthesis: false,
    });
    expect(report).not.toBeNull();
    expect(report!.totalVerifiedQuestions).toBeGreaterThan(0);
    expect(report!.predictedPracticeQuestions.length).toBeGreaterThan(0);
    expect(report!.predictedPracticeQuestions[0].officialDisclaimer).toBe(
      "AI-GENERATED PRACTICE QUESTION — NOT AN OFFICIAL CBSE QUESTION."
    );
    expect(report!.honestNotice).not.toContain("99%");
  });
});
