export type ExamClassLevel = "Class 10" | "Class 12";
export type ExamMedium = "English" | "Hindi" | "Bilingual";

export type ResourceCategory =
  | "main_board_paper"
  | "compartment_paper"
  | "second_board_paper"
  | "official_sample_paper"
  | "official_marking_scheme"
  | "official_curriculum"
  | "official_question_bank"
  | "third_party_reference";

export type SourceVerificationStatus =
  | "official_cbse_verified"
  | "official_cbse_incomplete"
  | "third_party_reference"
  | "ai_generated";

export type ProcessingStatus = "discovered" | "downloaded" | "parsed" | "failed" | "unavailable";
export type OcrStatus = "not_needed" | "completed" | "low_confidence_review" | "pending" | "failed";

export interface ExamResourceRecord {
  documentId: string;
  title: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  subjectCode?: string;
  medium: ExamMedium;
  academicYear: string;
  examinationYear: number;
  examinationType: ResourceCategory;
  setOrPaperCode?: string;
  sourceOrganization: string;
  originalSourceUrl: string;
  downloadUrl?: string;
  zipEntryPath?: string;
  copyrightOrLicense: string;
  fileFormat: "pdf" | "zip" | "html";
  fileSizeBytes?: number;
  pageCount?: number;
  processingStatus: ProcessingStatus;
  ocrStatus: OcrStatus;
  verificationStatus: SourceVerificationStatus;
  dateCollected: string;
  contentHash?: string;
  linkedMarkingSchemeId?: string;
  notes?: string;
}

export type CBSEQuestionType =
  | "MCQ"
  | "Assertion-Reason"
  | "Very Short Answer"
  | "Short Answer"
  | "Long Answer"
  | "Case-Based"
  | "Competency-Based"
  | "Grammar / Writing";

export interface QuestionBoundingBox {
  documentId: string;
  pageNumber: number;
  questionId: string;
  /** Normalized 0..1 coordinates relative to PDF page width/height (top-left origin) */
  x: number;
  y: number;
  width: number;
  height: number;
  sourceMethod: "pdf_text_coords" | "ocr_bbox" | "page_fallback";
  detectionConfidence: number;
}

export interface OfficialAnswerRecord {
  questionId: string;
  sourceType: "official_marking_scheme" | "ai_generated";
  markingSchemeDocumentId?: string;
  officialPoints?: string[];
  answerText: string;
  stepByStepExplanation: string;
  verificationLabel: string;
  language: "English" | "Hindi";
  generatedAt?: string;
}

export interface ExtractedPYQQuestion {
  id: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  medium: "English" | "Hindi";
  year: number;
  examType: "Main Board" | "Compartment" | "Second Board" | "Official SQP" | "Official Question Bank";
  paperCode: string;
  section: string;
  questionNumber: string;
  subQuestion: string | null;
  questionText: string;
  marks: number;
  chapterId: string;
  chapter: string;
  topic: string;
  questionType: CBSEQuestionType;
  sourceDocumentId: string;
  sourcePage: number;
  sourceVerification: SourceVerificationStatus;
  ocrConfidence: number;
  needsManualReview?: boolean;
  answerStatus: "official_matched" | "ai_explained" | "pending";
  sharedConceptId: string;
  syllabusAligned2027: boolean;
  location?: QuestionBoundingBox;
  officialAnswer?: OfficialAnswerRecord;
  repeatYears?: number[];
  hasDiagramOrTable?: boolean;
}

export type SyllabusTopicStatus =
  | "active"
  | "modified"
  | "new_2026_27"
  | "removed_from_2026_27";

export interface ExamChapterTopic {
  id: string;
  nameEn: string;
  nameHi?: string;
  keywords: string[];
  status: SyllabusTopicStatus;
}

export interface ExamChapterDefinition {
  id: string;
  number: number;
  unitName: string;
  nameEn: string;
  nameHi?: string;
  syllabusStatus: SyllabusTopicStatus;
  syllabusNote?: string;
  marksWeightageHint?: number;
  topics: ExamChapterTopic[];
}

export interface ExamSubjectCatalogItem {
  id: string;
  classLevel: ExamClassLevel;
  name: string;
  nameHi?: string;
  code: string;
  supportedMediums: ("English" | "Hindi")[];
  stream?: "Core" | "Science" | "Commerce" | "Humanities" | "Skill";
  curriculumYear: "2026-27";
  officialSyllabusUrl: string;
  examPatternSummary: {
    totalMarks: number;
    theoryMarks: number;
    internalOrPracticalMarks: number;
    durationMinutes: number;
    sectionsSummary: string;
  };
  chapters: ExamChapterDefinition[];
}

export type PredictionPriorityLabel =
  | "High historical recurrence"
  | "Moderate historical recurrence"
  | "Low historical recurrence"
  | "New or emerging question pattern"
  | "Important syllabus concept"
  | "Recent sample-paper pattern";

export interface ConceptFrequencyFeature {
  conceptId: string;
  topic: string;
  chapterId: string;
  chapterName: string;
  totalOccurrences: number;
  distinctBoardYears: number[];
  sqpOccurrences: number;
  recencyWeightedScore: number;
  consecutiveYearStreak: number;
  averageMarks: number;
  dominantTypes: CBSEQuestionType[];
  syllabusAligned2027: boolean;
  sampleQuestionIds: string[];
}

export interface PredictedPracticeQuestion {
  id: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  chapterId: string;
  chapterName: string;
  topic: string;
  questionText: string;
  questionType: CBSEQuestionType;
  suggestedMarks: number;
  priorityLabel: PredictionPriorityLabel;
  evidenceScore: number;
  calibratedProbability: number | null;
  calibrationNote: string;
  historicalEvidence: string;
  verifiedYears: number[];
  inspiredByConceptId: string;
  answer: string;
  stepByStepExplanation: string;
  medium: "English" | "Hindi";
  isAiGeneratedPractice: true;
}

export interface BacktestFoldResult {
  testYear: number;
  trainYears: number[];
  trainCount: number;
  testConceptCount: number;
  baselinePrecisionAt5: number;
  modelPrecisionAt5: number;
  baselineRecallAt5: number;
  modelRecallAt5: number;
  modelF1At5: number;
  brierScore: number;
  calibrationError: number;
}

export interface ModelEvaluationSummary {
  modelName: string;
  baselineName: string;
  datasetSize: number;
  evaluatedFolds: BacktestFoldResult[];
  avgBaselinePrecisionAt5: number;
  avgModelPrecisionAt5: number;
  avgModelRecallAt5: number;
  avgModelF1At5: number;
  avgBrierScore: number;
  avgCalibrationError: number;
  productionModelSelected: "statistical_recency_logreg" | "frequency_baseline";
  rationale: string;
  evaluatedAt: string;
}

export interface PredictionRunReport {
  runId: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  topicFilter?: string;
  medium: "English" | "Hindi";
  syllabusVersion: "2026-27";
  generatedAt: string;
  historicalRecordCount: number;
  boardYearsCovered: number[];
  sqpYearsCovered: number[];
  marksDistribution: Array<{ marks: number; count: number }>;
  questionTypeDistribution: Array<{ type: string; count: number }>;
  yearlyTrend: Array<{ year: number; boardCount: number; sqpCount: number }>;
  topRecurringConcepts: ConceptFrequencyFeature[];
  predictedQuestions: PredictedPracticeQuestion[];
  modelEvaluation: ModelEvaluationSummary | null;
  disclaimer: string;
}

export interface ResourceCoverageSummary {
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  totalDocuments: number;
  verifiedOfficialCount: number;
  mainBoardYears: number[];
  compartmentYears: number[];
  secondBoardYears: number[];
  sqpYears: number[];
  markingSchemeCount: number;
  targetWindowNote: string;
  missingYearsNote: string;
}

export interface IngestionJobRecord {
  jobId: string;
  startedAt: string;
  completedAt?: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  sourceUrl: string;
  status: "queued" | "running" | "completed" | "failed";
  stagesCompleted: string[];
  documentsProcessed: number;
  questionsExtracted: number;
  flaggedForReview: number;
  errorMessage?: string;
}

export interface ExamBookmarkRecord {
  id: string;
  questionId: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  chapter: string;
  year: number;
  examType: string;
  marks: number;
  questionText: string;
  answerSummary?: string;
  sourceDocumentId?: string;
  sourcePage?: number;
  savedAt: string;
}

export interface ExamPracticeAttemptRecord {
  id: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  testMode: "chapter" | "subject" | "full_mock" | "predicted_only";
  totalQuestions: number;
  correctCount: number;
  earnedMarks: number;
  maxMarks: number;
  accuracyPct: number;
  weakTopics: Array<{ topic: string; accuracyPct: number; missedCount: number }>;
  completedAt: string;
}
