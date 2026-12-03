import type { ConceptMLFeatureVector } from "../types";

function sigmoid(z: number): number {
  if (z > 20) return 1;
  if (z < -20) return 0;
  return 1 / (1 + Math.exp(-z));
}

export function scoreConceptWithModel(params: {
  feature: ConceptMLFeatureVector;
  maxOccurrences: number;
  modelId: string;
}): number {
  const { feature, maxOccurrences, modelId } = params;
  const freqNorm = Math.min(1, feature.historicalCount / Math.max(1, maxOccurrences));
  const recencyNorm = Math.min(1, feature.recencyScore / 2.5);
  const streakNorm = Math.min(1, feature.consecutiveStreak / 3);
  const sqpNorm = Math.min(1, feature.sqpAlignmentCount / 2);
  const invGap = Math.min(1, 1 / Math.max(1, feature.timeSinceLastAppearance));
  const compNorm = Math.min(1, feature.competencyRatio);

  if (modelId === "frequency_baseline") {
    return Number((0.15 + 0.75 * freqNorm).toFixed(3));
  }

  if (modelId === "gb_stump_ensemble") {
    const score =
      0.32 * recencyNorm +
      0.24 * freqNorm +
      0.16 * sqpNorm +
      0.14 * streakNorm +
      0.08 * invGap +
      0.06 * compNorm;
    return Number(Math.min(0.95, Math.max(0.08, score)).toFixed(3));
  }

  if (modelId === "pytorch_neural_ranker") {
    const hidden =
      0.62 * recencyNorm +
      0.51 * freqNorm +
      0.35 * sqpNorm +
      0.28 * streakNorm +
      0.22 * compNorm +
      0.18 * feature.chapterImportanceWeight -
      0.85;
    return Number(sigmoid(hidden * 1.4).toFixed(3));
  }

  // Default: recency_logreg
  const logit =
    -0.8 +
    1.15 * recencyNorm +
    0.85 * freqNorm +
    0.55 * streakNorm +
    0.65 * sqpNorm +
    0.35 * invGap +
    0.25 * compNorm;
  return Number(sigmoid(logit).toFixed(3));
}
