import type { LanguageCode } from "@/config/brand";
import { getAIProvider } from "@/lib/ai/ai-provider";
import { retrieveCurriculumContext } from "@/lib/ai/curriculum-retrieval";
import { curriculumCatalog, getChapterById } from "@/content/curriculum";
import type { ClassOption, SubjectId } from "@/types/student";

export type QuizDifficulty = "easy" | "medium" | "hard" | "mixed";
export type QuizQuestionType =
  | "mcq"
  | "true_false"
  | "fill_blank"
  | "short_answer"
  | "numerical"
  | "mixed";

export interface GeneratedQuestion {
  id: string;
  type: Exclude<QuizQuestionType, "mixed">;
  topic: string;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  marks: number;
}

export interface QuizGenerationParams {
  classLevel: ClassOption;
  subjectId: SubjectId;
  chapterId?: string;
  count: number;
  difficulty: QuizDifficulty;
  questionType: QuizQuestionType;
  language: LanguageCode;
}

function buildFallbackQuestions(params: QuizGenerationParams): GeneratedQuestion[] {
  const pool: GeneratedQuestion[] = [];

  const targetChapter = params.chapterId ? getChapterById(params.chapterId) : null;
  const chapters = targetChapter
    ? [{ subject: targetChapter.subject, chapter: targetChapter.chapter }]
    : curriculumCatalog
        .filter((s) => s.classLevel === params.classLevel && s.id === params.subjectId)
        .flatMap((s) => s.chapters.map((chapter) => ({ subject: s, chapter })));

  for (const item of chapters) {
    for (const q of item.chapter.practiceQuestions) {
      pool.push({
        id: `cur-${q.id}-${pool.length}`,
        type: "mcq",
        topic: item.chapter.title.en,
        question: q.question,
        options: q.options,
        correctAnswer: q.options[q.correctIndex] ?? q.options[0] ?? "",
        explanation: q.explanation,
        marks: 1,
      });
    }
  }

  if (pool.length === 0) {
    pool.push({
      id: "cur-default-1",
      type: "mcq",
      topic: "Core Concepts",
      question: `Which study habit best strengthens ${params.classLevel} ${params.subjectId} understanding?`,
      options: [
        "Solving step-by-step examples and reviewing mistakes",
        "Memorizing answers without reading reasoning",
        "Skipping basic definitions",
        "Studying only the night before exams",
      ],
      correctAnswer: "Solving step-by-step examples and reviewing mistakes",
      explanation: "Step-by-step practice helps identify and fix conceptual gaps early.",
      marks: 1,
    });
  }

  const out: GeneratedQuestion[] = [];
  for (let i = 0; i < params.count; i++) {
    const base = pool[i % pool.length];
    out.push({
      ...base,
      id: `q-${i + 1}-${base.id}`,
    });
  }
  return out;
}

export async function generateQuizQuestions(
  params: QuizGenerationParams
): Promise<{ questions: GeneratedQuestion[]; source: "ai_curriculum" | "verified_curriculum_fallback" }> {
  const count = Math.max(1, Math.min(30, params.count));
  const lesson = retrieveCurriculumContext({
    classLevel: params.classLevel,
    subjectId: params.subjectId,
    chapterId: params.chapterId,
  });

  const provider = getAIProvider();
  if (!provider.isConfigured()) {
    return {
      questions: buildFallbackQuestions({ ...params, count }),
      source: "verified_curriculum_fallback",
    };
  }

  const systemPrompt = [
    "You are an expert CBSE Class 9 & 10 assessment designer.",
    "Generate accurate, curriculum-aligned questions ONLY in valid JSON array format with no markdown code fences.",
    "Schema for each item: { \"type\": \"mcq\"|\"true_false\"|\"fill_blank\"|\"short_answer\"|\"numerical\", \"topic\": string, \"question\": string, \"options\": string[] (4 options for mcq, [\"True\",\"False\"] for true_false, omit for others), \"correctAnswer\": string, \"explanation\": string, \"marks\": number }.",
    `Language: ${params.language === "hi" ? "Hindi (Devanagari)" : params.language === "hinglish" ? "Hinglish" : "English"}.`,
    `Context (${lesson.sourceLabel}):\n${lesson.keyConceptsText}\n${lesson.lessonSummary}`,
  ].join("\n");

  const userPrompt = `Generate exactly ${count} ${params.difficulty} difficulty questions of type "${params.questionType}" for ${params.classLevel} ${params.subjectId} (${lesson.chapterTitle}). Return ONLY a JSON array.`;

  try {
    const result = await provider.generate({
      systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      temperature: 0.35,
      maxOutputTokens: 2048,
      timeoutMs: 25000,
    });

    const cleaned = result.text
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as Array<Partial<GeneratedQuestion>>;
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("INVALID_QUIZ_JSON");
    }

    const normalized: GeneratedQuestion[] = parsed.slice(0, count).map((item, idx) => {
      const qType =
        item.type === "true_false" ||
        item.type === "fill_blank" ||
        item.type === "short_answer" ||
        item.type === "numerical"
          ? item.type
          : "mcq";

      return {
        id: `ai-q-${Date.now()}-${idx + 1}`,
        type: qType,
        topic: String(item.topic || lesson.chapterTitle),
        question: String(item.question || "Concept check question"),
        options:
          qType === "mcq"
            ? Array.isArray(item.options) && item.options.length >= 2
              ? item.options.map(String)
              : ["Option A", "Option B", "Option C", "Option D"]
            : qType === "true_false"
              ? ["True", "False"]
              : undefined,
        correctAnswer: String(item.correctAnswer || ""),
        explanation: String(
          item.explanation || "Review the chapter concepts and worked examples."
        ),
        marks: typeof item.marks === "number" && item.marks > 0 ? item.marks : 1,
      };
    });

    return { questions: normalized, source: "ai_curriculum" };
  } catch {
    return {
      questions: buildFallbackQuestions({ ...params, count }),
      source: "verified_curriculum_fallback",
    };
  }
}
