import { describe, expect, it } from "vitest";
import {
  getActive2027Chapters,
  getExamSubjectById,
  getSubjectsForExamClass,
  searchChaptersAndTopics,
} from "../curriculum-2027";
import {
  buildBaselinePredictionReport,
  extractConceptFeatures,
  runChronologicalBacktest,
} from "../predictor-engine";
import {
  analyzeChapterRepeats,
  findRelatedQuestions,
  getAllIndexedResources,
  getAllQuestions,
  getCoverageForSubject,
} from "../question-store";
import {
  hasPdfMagicHeader,
  hasZipMagicHeader,
  isOfficialCbseUrl,
  sanitizeZipEntryPath,
} from "../security";
import type { ExtractedPYQQuestion } from "../types";

describe("CBSE Exam Intelligence — Security & SSRF Controls", () => {
  it("allows verified official CBSE HTTPS domains only", () => {
    expect(
      isOfficialCbseUrl("https://www.cbse.gov.in/cbsenew/question-paper/2025/X/Science.zip").valid
    ).toBe(true);
    expect(
      isOfficialCbseUrl("https://cbseacademic.nic.in/web_material/SQP/ClassX_2026_27/Science-SQP.pdf")
        .valid
    ).toBe(true);
  });

  it("blocks untrusted, HTTP, credentialed, and lookalike domains", () => {
    expect(isOfficialCbseUrl("http://www.cbse.gov.in/test.pdf").valid).toBe(false);
    expect(isOfficialCbseUrl("https://user:pass@www.cbse.gov.in/test.pdf").valid).toBe(false);
    expect(isOfficialCbseUrl("https://127.0.0.1/admin.pdf").valid).toBe(false);
    expect(isOfficialCbseUrl("https://169.254.169.254/latest/meta-data").valid).toBe(false);
    expect(isOfficialCbseUrl("https://cbse.gov.in.evil.com/paper.pdf").valid).toBe(false);
    expect(isOfficialCbseUrl("https://not-a-url").valid).toBe(false);
  });

  it("sanitizes ZIP entry paths against traversal and non-PDF entries", () => {
    expect(sanitizeZipEntryPath("Set1/31_1_1_Science.pdf")).toBe("Set1/31_1_1_Science.pdf");
    expect(sanitizeZipEntryPath("../../etc/passwd")).toBeNull();
    expect(sanitizeZipEntryPath("../secret.pdf")).toBeNull();
    expect(sanitizeZipEntryPath("script.exe")).toBeNull();
  });

  it("verifies PDF and ZIP magic headers", () => {
    expect(hasPdfMagicHeader(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]))).toBe(true);
    expect(hasPdfMagicHeader(new Uint8Array([0x3c, 0x68, 0x74, 0x6d, 0x6c]))).toBe(false);
    expect(hasZipMagicHeader(new Uint8Array([0x50, 0x4b, 0x03, 0x04]))).toBe(true);
    expect(hasZipMagicHeader(new Uint8Array([0x00, 0x00, 0x00, 0x00]))).toBe(false);
  });
});

describe("CBSE 2026–27 Separate Class 10 & Class 12 Curriculum Engines", () => {
  it("separates Class 10 and Class 12 catalogs cleanly", () => {
    const c10 = getSubjectsForExamClass("Class 10");
    const c12 = getSubjectsForExamClass("Class 12");
    expect(c10.length).toBeGreaterThanOrEqual(8);
    expect(c12.length).toBeGreaterThanOrEqual(15);
    expect(c10.every((s) => s.classLevel === "Class 10")).toBe(true);
    expect(c12.every((s) => s.classLevel === "Class 12")).toBe(true);
  });

  it("enforces accurate subject medium availability", () => {
    expect(getExamSubjectById("c10-science")?.supportedMediums).toEqual(["English", "Hindi"]);
    expect(getExamSubjectById("c10-it")?.supportedMediums).toEqual(["English"]);
    expect(getExamSubjectById("c12-cs")?.supportedMediums).toEqual(["English"]);
    expect(getExamSubjectById("c12-physics")?.supportedMediums).toEqual(["English", "Hindi"]);
  });

  it("supports bilingual English & Devanagari Hindi chapter search", () => {
    const enRes = searchChaptersAndTopics({
      classLevel: "Class 10",
      subjectId: "c10-science",
      query: "Life Processes",
    });
    expect(enRes.some((r) => r.chapter.nameEn.includes("Life Processes"))).toBe(true);

    const hiRes = searchChaptersAndTopics({
      classLevel: "Class 10",
      subjectId: "c10-science",
      query: "जैव प्रक्रम",
    });
    expect(hiRes.some((r) => r.chapter.nameEn.includes("Life Processes"))).toBe(true);

    const c12Res = searchChaptersAndTopics({
      classLevel: "Class 12",
      subjectId: "c12-physics",
      query: "Electrostatics",
    });
    expect(c12Res.length).toBeGreaterThan(0);
    expect(getActive2027Chapters("c10-math-standard").length).toBeGreaterThan(5);
  });
});

describe("Historical Feature Engineering, Repeat Detection & No-Leakage Backtest", () => {
  const sampleQuestions: ExtractedPYQQuestion[] = [
    {
      id: "q-2022-en",
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      subjectName: "Mathematics Standard",
      medium: "English",
      year: 2022,
      examType: "Main Board",
      paperCode: "30/1/1",
      section: "Section B",
      questionNumber: "Q21",
      subQuestion: null,
      questionText: "Find the nature of roots of the quadratic equation 2x^2 - 3x + 5 = 0 using discriminant.",
      marks: 2,
      chapterId: "c10-math-ch4",
      chapter: "Quadratic Equations",
      topic: "Nature of Roots (Discriminant)",
      questionType: "Short Answer",
      sourceDocumentId: "doc-2022",
      sourcePage: 3,
      sourceVerification: "official_cbse_verified",
      ocrConfidence: 0.98,
      answerStatus: "pending",
      sharedConceptId: "discriminant-roots",
      syllabusAligned2027: true,
    },
    {
      id: "q-2022-hi",
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      subjectName: "Mathematics Standard",
      medium: "Hindi",
      year: 2022,
      examType: "Main Board",
      paperCode: "30/1/1",
      section: "Section B",
      questionNumber: "Q21",
      subQuestion: null,
      questionText: "विविक्तकर का उपयोग करके द्विघात समीकरण 2x^2 - 3x + 5 = 0 के मूलों की प्रकृति ज्ञात कीजिए।",
      marks: 2,
      chapterId: "c10-math-ch4",
      chapter: "Quadratic Equations",
      topic: "Nature of Roots (Discriminant)",
      questionType: "Short Answer",
      sourceDocumentId: "doc-2022-hi",
      sourcePage: 3,
      sourceVerification: "official_cbse_verified",
      ocrConfidence: 0.94,
      answerStatus: "pending",
      sharedConceptId: "discriminant-roots",
      syllabusAligned2027: true,
    },
    {
      id: "q-2023-en",
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      subjectName: "Mathematics Standard",
      medium: "English",
      year: 2023,
      examType: "Main Board",
      paperCode: "30/2/1",
      section: "Section B",
      questionNumber: "Q22",
      subQuestion: null,
      questionText: "Find the nature of roots of the quadratic equation 3x^2 - 4x + 1 = 0 using discriminant.",
      marks: 2,
      chapterId: "c10-math-ch4",
      chapter: "Quadratic Equations",
      topic: "Nature of Roots (Discriminant)",
      questionType: "Short Answer",
      sourceDocumentId: "doc-2023",
      sourcePage: 4,
      sourceVerification: "official_cbse_verified",
      ocrConfidence: 0.97,
      answerStatus: "pending",
      sharedConceptId: "discriminant-roots",
      syllabusAligned2027: true,
    },
    {
      id: "q-2024-en",
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      subjectName: "Mathematics Standard",
      medium: "English",
      year: 2024,
      examType: "Main Board",
      paperCode: "30/1/1",
      section: "Section C",
      questionNumber: "Q26",
      subQuestion: null,
      questionText: "A train travels 360 km at a uniform speed; find speed by forming a quadratic equation.",
      marks: 3,
      chapterId: "c10-math-ch4",
      chapter: "Quadratic Equations",
      topic: "Word Problems on Quadratic Equations",
      questionType: "Short Answer",
      sourceDocumentId: "doc-2024",
      sourcePage: 5,
      sourceVerification: "official_cbse_verified",
      ocrConfidence: 0.97,
      answerStatus: "pending",
      sharedConceptId: "quad-word-problems",
      syllabusAligned2027: true,
    },
    {
      id: "q-2025-sqp",
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      subjectName: "Mathematics Standard",
      medium: "English",
      year: 2025,
      examType: "Official SQP",
      paperCode: "SQP-2025",
      section: "Section B",
      questionNumber: "Q24",
      subQuestion: null,
      questionText: "Using the quadratic discriminant, determine values of k for equal roots.",
      marks: 2,
      chapterId: "c10-math-ch4",
      chapter: "Quadratic Equations",
      topic: "Nature of Roots (Discriminant)",
      questionType: "Short Answer",
      sourceDocumentId: "doc-sqp-2025",
      sourcePage: 4,
      sourceVerification: "official_cbse_verified",
      ocrConfidence: 0.99,
      answerStatus: "pending",
      sharedConceptId: "discriminant-roots",
      syllabusAligned2027: true,
    },
  ];

  it("does not double-count English + Hindi translations or mix SQPs into Main Board years", () => {
    const feats = extractConceptFeatures({
      questions: sampleQuestions,
      referenceYear: 2027,
      syllabusAlignedOnly: true,
    });
    const disc = feats.find((f) => f.conceptId === "discriminant-roots");
    expect(disc).toBeDefined();
    expect(disc?.distinctBoardYears).toEqual([2022, 2023]);
    expect(disc?.sqpOccurrences).toBe(1);
    expect(disc?.totalOccurrences).toBe(3); // 2022 Board (deduped EN+HI), 2023 Board, 2025 SQP
  });

  it("detects near-exact repeat wording without falsely clustering unrelated same-chapter questions", () => {
    const clusters = analyzeChapterRepeats(sampleQuestions);
    const repeatCluster = clusters.find((c) => c.conceptId === "discriminant-roots");
    expect(repeatCluster).toBeDefined();
    expect(repeatCluster?.similarityKind).not.toBe("repeated_concept");
    // Unrelated word problem question should not be merged into discriminant repeat cluster
    expect(repeatCluster?.questions.some((q) => q.id === "q-2024-en")).toBe(false);
  });

  it("runs chronological backtesting strictly with trainYears < testYear (zero data leakage)", () => {
    const evalSummary = runChronologicalBacktest({
      classLevel: "Class 10",
      subjectId: "c10-math-standard",
      questions: sampleQuestions,
    });
    expect(evalSummary).not.toBeNull();
    for (const fold of evalSummary!.evaluatedFolds) {
      expect(fold.trainYears.every((y) => y < fold.testYear)).toBe(true);
      expect(fold.modelPrecisionAt5).toBeGreaterThanOrEqual(0);
      expect(fold.modelPrecisionAt5).toBeLessThanOrEqual(1);
      expect(fold.brierScore).toBeGreaterThanOrEqual(0);
    }
  });
});

describe("Real Extracted Official CBSE Repository Integrity", () => {
  it("contains verified official CBSE resources and real extracted questions with valid bounding boxes", () => {
    const resources = getAllIndexedResources();
    const questions = getAllQuestions();
    expect(resources.length).toBeGreaterThan(100);
    expect(questions.length).toBeGreaterThan(50);

    for (const q of questions.slice(0, 50)) {
      expect(q.sourcePage).toBeGreaterThanOrEqual(1);
      expect(q.questionText.length).toBeGreaterThan(10);
      expect(q.marks).toBeGreaterThanOrEqual(1);
      if (q.location) {
        expect(q.location.x).toBeGreaterThanOrEqual(0);
        expect(q.location.x).toBeLessThanOrEqual(1);
        expect(q.location.y).toBeGreaterThanOrEqual(0);
        expect(q.location.y).toBeLessThanOrEqual(1);
        expect(q.location.width).toBeGreaterThan(0);
        expect(q.location.height).toBeGreaterThan(0);
      }
    }

    const sciCoverage = getCoverageForSubject("c10-science");
    expect(sciCoverage).toBeDefined();
    expect(sciCoverage!.totalDocuments).toBeGreaterThan(0);
    expect(sciCoverage!.missingYearsNote).toContain("unavailable");
  });

  it("generates transparent Class 10 & Class 12 prediction reports without guaranteed claims", () => {
    const c10Report = buildBaselinePredictionReport({
      classLevel: "Class 10",
      subjectId: "c10-science",
      chapterId: "c10-sci-ch5",
      medium: "English",
      requestedCount: 5,
    });
    expect(c10Report.predictedQuestions).toHaveLength(5);
    expect(c10Report.disclaimer).toContain("CBSE does not endorse or guarantee");
    expect(c10Report.predictedQuestions.every((p) => p.isAiGeneratedPractice)).toBe(true);

    const c12Report = buildBaselinePredictionReport({
      classLevel: "Class 12",
      subjectId: "c12-physics",
      chapterId: "c12-phy-ch1",
      medium: "English",
      requestedCount: 4,
    });
    expect(c12Report.predictedQuestions).toHaveLength(4);
    expect(c12Report.classLevel).toBe("Class 12");

    const sampleQ = getAllQuestions()[0];
    if (sampleQ) {
      expect(Array.isArray(findRelatedQuestions(sampleQ, 3))).toBe(true);
    }
  });
});
