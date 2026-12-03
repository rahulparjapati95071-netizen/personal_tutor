import type {
  BacktestFoldResult,
  CBSEQuestionType,
  ConceptFrequencyFeature,
  ExamClassLevel,
  ExtractedPYQQuestion,
  PredictionPriorityLabel,
} from "@/lib/exam-intelligence/types";

export type AcademicSessionId = "2026-27" | "2025-26";
export type NcertMedium = "English" | "Hindi";

export type DocumentPermissionStatus =
  | "official_external_link"
  | "licensed_open_syllabus"
  | "student_uploaded_local"
  | "unavailable";

export type DocumentProcessingStatus =
  | "indexed"
  | "metadata_only"
  | "processing"
  | "failed"
  | "unavailable";

export type TextExtractionStatus = "completed" | "partial" | "pending" | "failed" | "not_applicable";
export type NcertOcrStatus = "not_needed" | "completed" | "needs_review" | "pending" | "failed";
export type ContentVerificationStatus = "verified" | "syllabus_aligned" | "needs_review" | "unavailable";

export interface NcertDocumentRecord {
  documentId: string;
  classLevel: ExamClassLevel;
  subjectId: string;
  subjectName: string;
  chapterNumber: number;
  chapterId: string;
  chapterName: string;
  chapterNameHi?: string;
  medium: NcertMedium;
  academicSession: AcademicSessionId;
  sourceOrganization: string;
  officialSourceUrl: string;
  bookCode?: string;
  documentType: "ncert_chapter_reference" | "open_syllabus_structured" | "student_uploaded_pdf";
  permissionStatus: DocumentPermissionStatus;
  licenseNote: string;
  fileChecksum?: string;
  pageCount: number;
  processingStatus: DocumentProcessingStatus;
  textExtractionStatus: TextExtractionStatus;
  ocrStatus: NcertOcrStatus;
  verificationStatus: ContentVerificationStatus;
  hindiAvailabilityNote?: string;
  lastUpdated: string;
}

export type HighlightCategory =
  | "frequently_asked"
  | "historical_pyq"
  | "important_definition"
  | "important_formula"
  | "important_date_event"
  | "important_diagram"
  | "scientific_reaction"
  | "numerical_concept"
  | "competency_based"
  | "syllabus_critical";

export type HighlightColorGroup = "amber" | "indigo" | "emerald" | "sky" | "violet";

export interface BoundingRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextOffsets {
  start: number;
  end: number;
}

export interface HighlightMetadata {
  paragraphId: string;
  highlightCategory: HighlightCategory;
  colorGroup: HighlightColorGroup;
  conceptId: string;
  historicalQuestionCount: number;
  linkedQuestionIds: string[];
  relatedChapterId: string;
  importanceScore: number;
  evidenceSource: string;
  verificationStatus: "verified" | "ai_suggested" | "curriculum_critical";
}

export type ParagraphContentKind =
  | "paragraph"
  | "heading"
  | "definition"
  | "formula"
  | "theorem"
  | "reaction"
  | "table"
  | "diagram"
  | "list"
  | "example";

export interface NcertParagraph {
  paragraphId: string;
  chapterId: string;
  sectionId: string;
  sectionNumber: string;
  sectionTitle: string;
  pageNumber: number;
  orderIndex: number;
  contentKind: ParagraphContentKind;
  textContent: string;
  language: NcertMedium;
  boundingRect: BoundingRect;
  textOffsets: TextOffsets;
  associatedConcepts: string[];
  formulaDisplay?: string;
  listItems?: string[];
  tableData?: {
    headers: string[];
    rows: string[][];
  };
  diagramMeta?: {
    title: string;
    caption: string;
    labels: string[];
  };
  highlight?: HighlightMetadata;
  ocrConfidence?: number;
}

export interface NcertChapterContent {
  document: NcertDocumentRecord;
  sections: Array<{
    sectionId: string;
    sectionNumber: string;
    title: string;
    pageNumber: number;
  }>;
  paragraphs: NcertParagraph[];
  hindiEditionAvailable: boolean;
  hindiAvailabilityMessage?: string;
  syllabusAlert2027?: string;
  hasRichTextualContent: boolean;
}

export type MappingVerificationStatus = "verified" | "ai_suggested" | "needs_review" | "rejected";

export interface ParagraphQuestionMapping {
  mappingId: string;
  paragraphId: string;
  conceptId: string;
  question: ExtractedPYQQuestion;
  mappingScore: number;
  matchExplanation: string;
  mappingMethod:
    | "exact_concept_and_semantic"
    | "semantic_embedding"
    | "bilingual_cross_lingual"
    | "keyword_and_topic";
  verificationStatus: MappingVerificationStatus;
  crossLingual: boolean;
  originalLanguage: "English" | "Hindi";
}

export interface ParagraphIntelligencePayload {
  paragraph: NcertParagraph;
  chapterName: string;
  subjectName: string;
  classLevel: ExamClassLevel;
  matchedConcepts: Array<{
    conceptId: string;
    topicName: string;
    topicNameHi?: string;
    historicalCount: number;
    yearsAppeared: number[];
  }>;
  mappedQuestions: ParagraphQuestionMapping[];
  aiRelationshipExplanation: string;
  explanationSource: "gemini_ai" | "evidence_synthesizer";
  importantKeywords: string[];
  commonMistakes: string[];
}

export interface ConceptMLFeatureVector {
  conceptId: string;
  topic: string;
  chapterId: string;
  chapterName: string;
  historicalCount: number;
  yearsAppeared: number[];
  timeSinceLastAppearance: number;
  avgMarks: number;
  maxMarks: number;
  minMarks: number;
  dominantQuestionTypes: CBSEQuestionType[];
  competencyRatio: number;
  sqpAlignmentCount: number;
  recencyScore: number;
  consecutiveStreak: number;
  syllabusAligned2027: boolean;
  chapterImportanceWeight: number;
}

export interface EvaluatedModelSummary {
  modelId: string;
  displayName: string;
  family: "baseline" | "linear_ml" | "tree_ensemble" | "deep_neural";
  precisionAt5: number;
  precisionAt10: number;
  recallAt5: number;
  f1At5: number;
  mrr: number;
  brierScore: number;
  calibrationError: number;
  beatsBaseline: boolean;
  status: "production" | "experimental" | "candidate" | "rolled_back";
  folds: BacktestFoldResult[];
}

export interface MlModelsEvaluationReport {
  generatedAt: string;
  datasetSize: number;
  cleanQuestionsUsed: number;
  excludedNoisyCount: number;
  subjectsEvaluated: number;
  activeProductionModelId: string;
  selectionSummary: string;
  models: EvaluatedModelSummary[];
  subjectBreakdown: Array<{
    subjectId: string;
    datasetSize: number;
    boardYears: number[];
    bestModelId: string;
    precisionAt5: number;
    precisionAt10: number;
    recallAt5: number;
    brierScore: number;
  }>;
}

export interface TopicPriorityItem {
  conceptId: string;
  topic: string;
  historicalAppearances: number;
  yearsAppeared: number[];
  avgMarks: number;
  dominantTypes: CBSEQuestionType[];
  priority: "High" | "Medium" | "Moderate" | "Low";
  priorityLabel: PredictionPriorityLabel;
  confidenceLabel: "Model validated" | "Limited data" | "Experimental";
  rankingScore: number;
  featureVector: ConceptMLFeatureVector;
}

export interface NcertPracticePrediction {
  id: string;
  chapterId: string;
  chapterName: string;
  topic: string;
  questionText: string;
  questionType: CBSEQuestionType;
  suggestedMarks: number;
  difficulty: "Easy" | "Medium" | "Competency / HOTS";
  recommendationReason: string;
  supportingYears: number[];
  relatedQuestionIds: string[];
  modelVersion: string;
  evidenceLabel: "High historical priority" | "Strong syllabus relevance" | "Recommended practice" | "Experimental prediction";
  answer: string;
  stepByStepExplanation: string;
  medium: NcertMedium;
  officialDisclaimer: "AI-GENERATED PRACTICE QUESTION — NOT AN OFFICIAL CBSE QUESTION.";
}

export interface NcertChapterAnalysisReport {
  runId: string;
  classLevel: ExamClassLevel;
  academicSession: AcademicSessionId;
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  medium: NcertMedium;
  generatedAt: string;
  totalVerifiedQuestions: number;
  boardYearsCovered: number[];
  sqpYearsCovered: number[];
  missingDataWarnings: string[];
  syllabusRelevanceNote: string;
  marksDistribution: Array<{ marks: number; count: number }>;
  questionTypeDistribution: Array<{ type: string; count: number }>;
  yearlyTrend: Array<{ year: number; boardCount: number; sqpCount: number }>;
  topicPriorities: TopicPriorityItem[];
  topRecurringConcepts: ConceptFrequencyFeature[];
  predictedPracticeQuestions: NcertPracticePrediction[];
  activeModelId: string;
  modelPerformance: MlModelsEvaluationReport | null;
  honestNotice: string;
}

export interface StudentNcertBookmark {
  id: string;
  paragraphId: string;
  chapterId: string;
  chapterName: string;
  subjectId: string;
  classLevel: ExamClassLevel;
  sectionTitle: string;
  excerpt: string;
  pageNumber: number;
  language: NcertMedium;
  savedAt: string;
}

export interface StudentReadingProgress {
  chapterId: string;
  subjectId: string;
  classLevel: ExamClassLevel;
  lastPage: number;
  totalPages: number;
  completionPct: number;
  exploredParagraphIds: string[];
  updatedAt: string;
}

export interface MappingReportRecord {
  id: string;
  uid: string;
  paragraphId: string;
  questionId: string;
  chapterId: string;
  reason: string;
  status: "pending" | "approved_removal" | "rejected_report";
  createdAt: string;
}
