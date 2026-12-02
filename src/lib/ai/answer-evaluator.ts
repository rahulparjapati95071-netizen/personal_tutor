import type { GeneratedQuestion } from "@/lib/ai/quiz-generator";

export interface EvaluatedQuestionResult {
  questionId: string;
  topic: string;
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  marksEarned: number;
  maxMarks: number;
  explanation: string;
}

export interface TopicBreakdown {
  topic: string;
  correct: number;
  total: number;
  accuracyPct: number;
}

export interface QuizEvaluationSummary {
  totalMarks: number;
  maxMarks: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPct: number;
  results: EvaluatedQuestionResult[];
  topicBreakdown: TopicBreakdown[];
  encouragingSummary: string;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.,;!?]+$/g, "");
}

export function evaluateQuizAttempt(
  questions: GeneratedQuestion[],
  studentAnswers: Record<string, string>
): QuizEvaluationSummary {
  let totalMarks = 0;
  let maxMarks = 0;
  let correctCount = 0;
  const topicMap = new Map<string, { correct: number; total: number }>();

  const results: EvaluatedQuestionResult[] = questions.map((q) => {
    const rawStudent = studentAnswers[q.id] ?? "";
    const normStudent = normalizeAnswer(rawStudent);
    const normExpected = normalizeAnswer(q.correctAnswer);

    let isCorrect = false;
    if (normStudent.length > 0 && normExpected.length > 0) {
      if (q.type === "short_answer") {
        isCorrect =
          normStudent === normExpected ||
          normStudent.includes(normExpected) ||
          normExpected.includes(normStudent);
      } else {
        isCorrect = normStudent === normExpected;
      }
    }

    const marksEarned = isCorrect ? q.marks : 0;
    totalMarks += marksEarned;
    maxMarks += q.marks;
    if (isCorrect) correctCount += 1;

    const prevTopic = topicMap.get(q.topic) ?? { correct: 0, total: 0 };
    topicMap.set(q.topic, {
      correct: prevTopic.correct + (isCorrect ? 1 : 0),
      total: prevTopic.total + 1,
    });

    return {
      questionId: q.id,
      topic: q.topic,
      question: q.question,
      studentAnswer: rawStudent || "(Not answered)",
      correctAnswer: q.correctAnswer,
      isCorrect,
      marksEarned,
      maxMarks: q.marks,
      explanation: q.explanation,
    };
  });

  const incorrectCount = questions.length - correctCount;
  const accuracyPct =
    questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

  const topicBreakdown: TopicBreakdown[] = Array.from(topicMap.entries()).map(
    ([topic, stats]) => ({
      topic,
      correct: stats.correct,
      total: stats.total,
      accuracyPct: Math.round((stats.correct / stats.total) * 100),
    })
  );

  let encouragingSummary = `You answered ${correctCount} out of ${questions.length} questions correctly.`;
  if (accuracyPct >= 80) {
    encouragingSummary = `Great progress! You answered ${correctCount} out of ${questions.length} questions correctly (${accuracyPct}%).`;
  } else if (accuracyPct >= 50) {
    encouragingSummary = `Solid effort! You answered ${correctCount} out of ${questions.length} correctly—review the explanations below to strengthen the remaining topics.`;
  } else {
    encouragingSummary = `Good practice start! You got ${correctCount} out of ${questions.length} right. Let's review the missed concepts calmly and retake those questions.`;
  }

  return {
    totalMarks,
    maxMarks,
    correctCount,
    incorrectCount,
    accuracyPct,
    results,
    topicBreakdown,
    encouragingSummary,
  };
}
