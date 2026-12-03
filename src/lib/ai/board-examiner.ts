import { getAIProvider } from "@/lib/ai/ai-provider";
import { MISTAKE_ERROR_CATEGORIES, type MistakeErrorCategory } from "@/lib/learning/mistake-book";

export const RUBRIC_VERSION = "cbse-rubric-2026-27-v1";

export interface BoardExaminerEvaluation {
  evaluationId: string;
  rubricVersion: string;
  classLevel: "Class 9" | "Class 10" | "Class 12";
  subject: string;
  chapter: string;
  questionText: string;
  maxMarks: number;
  extractedAnswer: string;
  handwritingReadable: boolean;
  clarityPrompt?: string;
  estimatedMarks: number;
  correctMarkingPoints: string[];
  missingMarkingPoints: string[];
  incorrectStatements: string[];
  conceptualErrors: string[];
  calculationErrors: string[];
  missingKeywords: string[];
  stepByStepCorrections: string[];
  modelAnswer: string;
  improvementRecommendations: string[];
  suggestedErrorCategory: MistakeErrorCategory;
  evaluationSource: "official_marking_scheme" | "cbse_rubric_ai_estimate";
  disclaimer: string;
  evaluatedAt: string;
}

function subjectSpecificInstructions(subject: string): string {
  const low = subject.toLowerCase();
  if (low.includes("math")) {
    return "Mathematics rubric: evaluate formulas, substitution, algebraic/arithmetic calculation steps, units, final answer, and award partial credit for valid steps.";
  }
  if (low.includes("science") || low.includes("physics") || low.includes("chemistry") || low.includes("biology")) {
    return "Science rubric: verify scientific laws/concepts, balanced chemical equations/formulas, NCERT keywords, reasoning, and diagram labeling where relevant.";
  }
  if (low.includes("social") || low.includes("history") || low.includes("geography") || low.includes("political") || low.includes("economics")) {
    return "Social Science rubric: verify factual accuracy, distinct marking points, cause-effect explanation, terminology, and concrete CBSE examples.";
  }
  return "Language rubric (English/Hindi): evaluate content relevance, grammar, expression, structure, and format appropriateness.";
}

function buildFallbackEvaluation(params: {
  classLevel: "Class 9" | "Class 10" | "Class 12";
  subject: string;
  chapter: string;
  questionText: string;
  maxMarks: number;
  studentText: string;
  officialScheme?: string;
}): BoardExaminerEvaluation {
  const text = params.studentText.trim();
  const ref = params.officialScheme || "";
  const refTokens = Array.from(
    new Set(
      ref
        .toLowerCase()
        .replace(/[^a-z0-9\u0900-\u097f\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 4)
    )
  ).slice(0, 8);

  const matched = refTokens.filter((t) => text.toLowerCase().includes(t));
  const missing = refTokens.filter((t) => !text.toLowerCase().includes(t)).slice(0, 4);
  const ratio =
    refTokens.length > 0
      ? Math.min(1, matched.length / Math.max(2, Math.min(5, refTokens.length)))
      : Math.min(1, text.length / Math.max(40, params.maxMarks * 45));
  const estimatedMarks = text ? Math.round(params.maxMarks * ratio * 2) / 2 : 0;

  return {
    evaluationId: `eval-${Date.now()}`,
    rubricVersion: RUBRIC_VERSION,
    classLevel: params.classLevel,
    subject: params.subject,
    chapter: params.chapter,
    questionText: params.questionText,
    maxMarks: params.maxMarks,
    extractedAnswer: text || "(No readable text extracted)",
    handwritingReadable: Boolean(text),
    clarityPrompt: text
      ? undefined
      : "No readable text was provided or extracted. Please upload a clearer photo or type/edit your answer below.",
    estimatedMarks,
    correctMarkingPoints:
      matched.length > 0
        ? [`Included key concept(s): ${matched.join(", ")}`]
        : text
          ? ["Attempted relevant response structure."]
          : [],
    missingMarkingPoints:
      missing.length > 0
        ? [`Missing key NCERT/CBSE terms: ${missing.join(", ")}`]
        : ["Check full CBSE step-marking points against the model answer."],
    incorrectStatements: [],
    conceptualErrors: [],
    calculationErrors: [],
    missingKeywords: missing,
    stepByStepCorrections: [
      "Compare your steps against the model answer and verify each formula/keyword.",
    ],
    modelAnswer:
      params.officialScheme ||
      `Write a structured ${params.maxMarks}-mark NCERT response covering definitions, formulas/equations, and conclusions for ${params.chapter}.`,
    improvementRecommendations: [
      "Underline key NCERT terms and state units/equations explicitly.",
    ],
    suggestedErrorCategory: missing.length > 0 ? "Missing keywords" : "Incomplete answer",
    evaluationSource: params.officialScheme
      ? "official_marking_scheme"
      : "cbse_rubric_ai_estimate",
    disclaimer:
      "AI/Rubric-estimated score for practice feedback only — never an official CBSE board mark.",
    evaluatedAt: new Date().toISOString(),
  };
}

export async function evaluateBoardAnswer(params: {
  classLevel: "Class 9" | "Class 10" | "Class 12";
  subject: string;
  chapter: string;
  questionText: string;
  maxMarks: number;
  typedAnswer?: string;
  officialScheme?: string;
  fileBase64?: string;
  fileMimeType?: "image/png" | "image/jpeg" | "image/webp" | "application/pdf";
}): Promise<BoardExaminerEvaluation> {
  const ai = getAIProvider();
  const typed = (params.typedAnswer || "").trim();

  if (!ai.isConfigured()) {
    return buildFallbackEvaluation({
      ...params,
      studentText: typed,
    });
  }

  const systemPrompt = [
    `You are a strict yet supportive CBSE ${params.classLevel} ${params.subject} Board Examiner.`,
    subjectSpecificInstructions(params.subject),
    `Chapter: ${params.chapter} | Maximum Marks: ${params.maxMarks}.`,
    params.officialScheme
      ? `Official CBSE Marking Scheme Reference (prioritize this rubric):\n${params.officialScheme}`
      : "No official marking scheme attached; apply transparent CBSE 2026-27 step-marking rubric.",
    "If an uploaded handwritten image/PDF is blurry, blank, or unreadable, set handwritingReadable=false and provide a polite clarityPrompt asking the student to upload a clearer image or edit the extracted text.",
    `suggestedErrorCategory MUST be one of: ${MISTAKE_ERROR_CATEGORIES.join(", ")}.`,
    "Return ONLY valid JSON with keys: handwritingReadable (boolean), clarityPrompt (string|null), extractedAnswer (string), estimatedMarks (number 0..maxMarks), correctMarkingPoints (string[]), missingMarkingPoints (string[]), incorrectStatements (string[]), conceptualErrors (string[]), calculationErrors (string[]), missingKeywords (string[]), stepByStepCorrections (string[]), modelAnswer (string), improvementRecommendations (string[]), suggestedErrorCategory (string).",
  ].join("\n");

  const userPrompt = [
    `Question (${params.maxMarks} marks): ${params.questionText}`,
    typed ? `Student typed/corrected answer:\n${typed}` : "Read the student's handwritten answer from the attached file and evaluate it.",
  ].join("\n\n");

  try {
    const res = await ai.generate({
      systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      imageBase64: params.fileBase64,
      imageMimeType: params.fileMimeType,
      temperature: 0.15,
      maxOutputTokens: 1600,
      timeoutMs: 30_000,
    });

    const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<BoardExaminerEvaluation>;
    const cat = MISTAKE_ERROR_CATEGORIES.includes(
      parsed.suggestedErrorCategory as MistakeErrorCategory
    )
      ? (parsed.suggestedErrorCategory as MistakeErrorCategory)
      : "Incomplete answer";

    const rawMarks =
      typeof parsed.estimatedMarks === "number" ? parsed.estimatedMarks : 0;

    return {
      evaluationId: `eval-${Date.now()}`,
      rubricVersion: RUBRIC_VERSION,
      classLevel: params.classLevel,
      subject: params.subject,
      chapter: params.chapter,
      questionText: params.questionText,
      maxMarks: params.maxMarks,
      extractedAnswer: parsed.extractedAnswer || typed || "(Unable to extract handwriting)",
      handwritingReadable: parsed.handwritingReadable ?? true,
      clarityPrompt: parsed.clarityPrompt || undefined,
      estimatedMarks: Math.max(0, Math.min(params.maxMarks, rawMarks)),
      correctMarkingPoints: Array.isArray(parsed.correctMarkingPoints)
        ? parsed.correctMarkingPoints
        : [],
      missingMarkingPoints: Array.isArray(parsed.missingMarkingPoints)
        ? parsed.missingMarkingPoints
        : [],
      incorrectStatements: Array.isArray(parsed.incorrectStatements)
        ? parsed.incorrectStatements
        : [],
      conceptualErrors: Array.isArray(parsed.conceptualErrors)
        ? parsed.conceptualErrors
        : [],
      calculationErrors: Array.isArray(parsed.calculationErrors)
        ? parsed.calculationErrors
        : [],
      missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : [],
      stepByStepCorrections: Array.isArray(parsed.stepByStepCorrections)
        ? parsed.stepByStepCorrections
        : [],
      modelAnswer: parsed.modelAnswer || params.officialScheme || "See NCERT chapter solution.",
      improvementRecommendations: Array.isArray(parsed.improvementRecommendations)
        ? parsed.improvementRecommendations
        : [],
      suggestedErrorCategory: cat,
      evaluationSource: params.officialScheme
        ? "official_marking_scheme"
        : "cbse_rubric_ai_estimate",
      disclaimer:
        "AI-generated evaluation estimate for learning feedback — not an official CBSE board mark.",
      evaluatedAt: new Date().toISOString(),
    };
  } catch {
    return buildFallbackEvaluation({
      ...params,
      studentText: typed,
    });
  }
}
