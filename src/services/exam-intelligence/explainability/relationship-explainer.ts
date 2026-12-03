import { getAIProvider } from "@/lib/ai/ai-provider";
import { tokenizeBilingual } from "../preprocessing/text-normalizer";
import type { NcertParagraph, ParagraphQuestionMapping } from "../types";

export async function explainParagraphToQuestionsRelationship(params: {
  paragraph: NcertParagraph;
  chapterName: string;
  subjectName: string;
  mappings: ParagraphQuestionMapping[];
  useAi?: boolean;
}): Promise<{
  explanation: string;
  source: "gemini_ai" | "evidence_synthesizer";
  importantKeywords: string[];
  commonMistakes: string[];
}> {
  const { paragraph, chapterName, subjectName, mappings } = params;

  const keywords = Array.from(
    new Set(
      tokenizeBilingual(
        `${paragraph.sectionTitle} ${paragraph.textContent} ${paragraph.formulaDisplay || ""}`
      ).filter((t) => !t.startsWith("__bridge_") && t.length >= 4)
    )
  ).slice(0, 8);

  const deterministicMistakes = buildDeterministicMistakes(paragraph, subjectName);

  const years = Array.from(new Set(mappings.map((m) => m.question.year))).sort((a, b) => a - b);
  const marksList = Array.from(new Set(mappings.map((m) => m.question.marks))).sort((a, b) => a - b);

  const deterministicExplanation =
    mappings.length > 0
      ? `This NCERT section (${paragraph.sectionNumber}: ${paragraph.sectionTitle}) directly anchors ${mappings.length} historical CBSE question(s) across ${years.join(", ")} carrying ${marksList.map((m) => `${m}M`).join(", ")}. Board examiners typically transform this paragraph's core ${paragraph.contentKind === "formula" ? "formula and sign/unit rules" : paragraph.contentKind === "theorem" ? "theorem statement and proof steps" : "definition and application conditions"} into ${mappings[0].question.questionType} items.`
      : `This NCERT paragraph (${paragraph.sectionNumber}: ${paragraph.sectionTitle}) is indexed in the 2026–27 ${subjectName} syllabus for "${chapterName}". No verified historical board paper in the current archive directly matched this specific sub-paragraph yet, so treat it as syllabus-aligned conceptual preparation.`;

  const ai = getAIProvider();
  if (!params.useAi || !ai.isConfigured() || mappings.length === 0) {
    return {
      explanation: deterministicExplanation,
      source: "evidence_synthesizer",
      importantKeywords: keywords,
      commonMistakes: deterministicMistakes,
    };
  }

  try {
    const sampleQs = mappings
      .slice(0, 4)
      .map(
        (m, i) =>
          `${i + 1}. [${m.question.year} • ${m.question.marks}M • ${m.question.questionType}] ${m.question.questionText.slice(0, 240)}`
      )
      .join("\n");

    const res = await ai.generate({
      systemPrompt: [
        "You are a CBSE Board Exam Pedagogical Analyst.",
        "Explain concisely (3-4 sentences) how the selected NCERT paragraph is tested in the listed verified CBSE historical questions.",
        "Also output 2 common student mistakes and up to 5 marking-scheme keywords.",
        "Return strict JSON: {\"explanation\": string, \"commonMistakes\": string[], \"importantKeywords\": string[]}.",
        "Never invent extra years or fake marking rules.",
      ].join("\n"),
      messages: [
        {
          role: "user",
          content: `Subject: ${subjectName} | Chapter: ${chapterName}\nNCERT Paragraph (${paragraph.language}): ${paragraph.textContent}\n\nVerified Historical CBSE Questions:\n${sampleQs}`,
        },
      ],
      temperature: 0.25,
      maxOutputTokens: 450,
    });

    const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      explanation?: string;
      commonMistakes?: string[];
      importantKeywords?: string[];
    };
    if (parsed.explanation) {
      return {
        explanation: parsed.explanation,
        source: "gemini_ai",
        importantKeywords:
          Array.isArray(parsed.importantKeywords) && parsed.importantKeywords.length > 0
            ? parsed.importantKeywords.slice(0, 6)
            : keywords,
        commonMistakes:
          Array.isArray(parsed.commonMistakes) && parsed.commonMistakes.length > 0
            ? parsed.commonMistakes.slice(0, 4)
            : deterministicMistakes,
      };
    }
  } catch {
    // Fall back cleanly to deterministic evidence synthesizer
  }

  return {
    explanation: deterministicExplanation,
    source: "evidence_synthesizer",
    importantKeywords: keywords,
    commonMistakes: deterministicMistakes,
  };
}

function buildDeterministicMistakes(paragraph: NcertParagraph, subjectName: string): string[] {
  if (paragraph.contentKind === "formula") {
    return [
      "Substituting values without converting units (e.g., cm to m or minutes to hours).",
      "Ignoring sign conventions or domain restrictions in the formula.",
    ];
  }
  if (paragraph.contentKind === "reaction") {
    return [
      "Forgetting to balance stoichiometry and write physical states (s, l, g, aq) or reaction conditions (Δ / catalyst).",
      "Confusing oxidising agent with the substance getting oxidised.",
    ];
  }
  if (paragraph.contentKind === "theorem") {
    return [
      "Skipping 'Given', 'To Prove', and construction steps in 3/5-mark theorem answers.",
      "Applying the theorem without verifying its preconditions (e.g., parallel lines for BPT).",
    ];
  }
  return [
    `Omitting exact NCERT terminology expected in ${subjectName} CBSE marking schemes.`,
    "Writing vague summaries instead of point-wise step markers aligned to question marks.",
  ];
}
