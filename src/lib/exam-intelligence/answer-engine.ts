import { getAIProvider } from "@/lib/ai/ai-provider";
import { getExamSubjectById } from "./curriculum-2027";
import type { ExtractedPYQQuestion, OfficialAnswerRecord } from "./types";

function getSubjectAnswerStructure(subjectName: string): string {
  const low = subjectName.toLowerCase();
  if (low.includes("math")) {
    return "Structure clearly with headings: **Given**, **Required**, **Formula / Theorem**, **Step-by-step Solution**, **Final Answer**, **Verification**, and **Common Mistakes**.";
  }
  if (
    low.includes("science") ||
    low.includes("physics") ||
    low.includes("chemistry") ||
    low.includes("biology")
  ) {
    return "Structure clearly with headings: **Direct Answer**, **Scientific Explanation**, **Equations / Formulas** (if applicable), **Diagram Guidance** (if relevant), and **Important Keywords**.";
  }
  if (
    low.includes("social") ||
    low.includes("history") ||
    low.includes("geography") ||
    low.includes("political") ||
    low.includes("economics") ||
    low.includes("sociology") ||
    low.includes("business") ||
    low.includes("accountancy") ||
    low.includes("psychology")
  ) {
    return "Structure clearly with headings: **Context**, **Main Points**, **Explanation**, **Relevant Examples / Data**, and **Conclusion**.";
  }
  if (low.includes("computer") || low.includes("informatics") || low.includes("artificial") || low.includes("information")) {
    return "Structure clearly with headings: **Direct Answer**, **Technical / Code Explanation**, **Syntax / Output Verification**, and **Exam Marking Keywords**.";
  }
  return "Structure clearly with headings: **Correct Answer**, **Explanation**, **Textbook / Grammar Context**, and **Exam-Appropriate Format**.";
}

function getMarksGuidance(marks: number): string {
  if (marks <= 1) return "1 mark: concise, exact response.";
  if (marks === 2) return "2 marks: two crisp value points or a brief derivation.";
  if (marks === 3) return "3 marks: developed explanation with three clear points or steps.";
  if (marks === 4) return "4 marks: structured case/competency sub-part breakdown.";
  return `${marks} marks: comprehensive board-exam structured answer with examples/diagrams where needed.`;
}

export async function generateQuestionExplanation(params: {
  question: ExtractedPYQQuestion;
  language: "English" | "Hindi";
}): Promise<OfficialAnswerRecord> {
  const { question, language } = params;

  // Priority 1: If official CBSE marking scheme answer exists and user requests same medium, preserve official answer verbatim
  if (
    question.officialAnswer &&
    question.officialAnswer.sourceType === "official_marking_scheme" &&
    question.officialAnswer.language === language
  ) {
    return question.officialAnswer;
  }

  const subject = getExamSubjectById(question.subjectId);
  const subjectName = subject?.name || question.subjectName;
  const formatGuide = getSubjectAnswerStructure(subjectName);
  const marksGuide = getMarksGuidance(question.marks);

  const ai = getAIProvider();
  if (!ai.isConfigured()) {
    return {
      questionId: question.id,
      sourceType: "ai_generated",
      answerText:
        question.officialAnswer?.answerText ||
        `Refer to NCERT ${question.classLevel} ${subjectName} — ${question.chapter} (${question.topic}).`,
      stepByStepExplanation:
        question.officialAnswer?.stepByStepExplanation ||
        "AI provider is not configured on the server; configure GEMINI_API_KEY in .env.local to generate full step-by-step explanations.",
      verificationLabel: "AI-generated explanation — not an official CBSE answer key.",
      language,
      generatedAt: new Date().toISOString(),
    };
  }

  const systemPrompt = [
    "You are an expert CBSE Board Exam Evaluator & Tutor for the 2026-27 syllabus.",
    `Subject: ${subjectName} (${question.classLevel}, Code ${subject?.code || "CBSE"}).`,
    `Chapter: ${question.chapter} | Topic: ${question.topic}.`,
    `Target Response Language: ${language}. ${language === "Hindi" ? "Use accurate Devanagari Hindi mathematical/scientific terminology." : ""}`,
    formatGuide,
    `Marks Adaptation (${marksGuide}). Do not invent fake CBSE circulars or pretend this is an official marking scheme.`,
    "If an official marking scheme snippet is provided below, align your explanation strictly with those official marking points.",
    "Return JSON only with keys: answerText (string), stepByStepExplanation (string).",
  ].join("\n");

  const userPrompt = [
    `Question (${question.year} ${question.examType}, ${question.marks} mark(s), ${question.questionType}):`,
    question.questionText,
    question.officialAnswer?.answerText
      ? `\nOfficial CBSE Marking Scheme Reference:\n${question.officialAnswer.answerText}`
      : "",
  ].join("\n");

  try {
    const res = await ai.generate({
      systemPrompt,
      messages: [{ role: "user", content: userPrompt }],
      temperature: 0.25,
      maxOutputTokens: 1200,
    });
    const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      answerText?: string;
      stepByStepExplanation?: string;
    };

    return {
      questionId: question.id,
      sourceType: "ai_generated",
      answerText: parsed.answerText || res.text,
      stepByStepExplanation: parsed.stepByStepExplanation || res.text,
      verificationLabel: "AI-generated explanation — not an official CBSE answer key.",
      language,
      generatedAt: new Date().toISOString(),
    };
  } catch {
    return {
      questionId: question.id,
      sourceType: "ai_generated",
      answerText:
        question.officialAnswer?.answerText ||
        `Core concept: ${question.topic} (${question.chapter}).`,
      stepByStepExplanation:
        question.officialAnswer?.stepByStepExplanation ||
        `Solve using the NCERT ${question.chapter} principles for ${question.marks} mark(s).`,
      verificationLabel: "AI-generated explanation — not an official CBSE answer key.",
      language,
      generatedAt: new Date().toISOString(),
    };
  }
}
