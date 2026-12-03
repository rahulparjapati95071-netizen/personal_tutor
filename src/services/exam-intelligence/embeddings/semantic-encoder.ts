import { extractCharNgrams, tokenizeBilingual } from "../preprocessing/text-normalizer";

const EMBEDDING_DIM = 128;

function fnv1aHash(token: string): number {
  let hash = 2166136261;
  for (let i = 0; i < token.length; i++) {
    hash ^= token.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Computes a deterministic 128-dimensional L2-normalized multilingual semantic
 * vector combining word tokens, cross-lingual bridge tags, and character 3-grams.
 * Runs cleanly in both Node.js serverless routes and browser without external dependencies.
 */
export function computeMultilingualEmbedding(text: string): number[] {
  const vec = new Float64Array(EMBEDDING_DIM);
  const tokens = tokenizeBilingual(text);
  const grams = extractCharNgrams(text, 3);

  for (const tok of tokens) {
    const h = fnv1aHash(tok);
    const idx = h % EMBEDDING_DIM;
    const sign = ((h >>> 8) & 1) === 0 ? 1 : -1;
    // Give cross-lingual concept bridge tokens higher weight
    const weight = tok.startsWith("__bridge_") ? 5.5 : 1.5;
    vec[idx] += sign * weight;
  }

  for (const gram of grams.slice(0, 220)) {
    const h = fnv1aHash(gram);
    const idx = h % EMBEDDING_DIM;
    const sign = ((h >>> 8) & 1) === 0 ? 1 : -1;
    vec[idx] += sign * 0.35;
  }

  let normSq = 0;
  for (let i = 0; i < EMBEDDING_DIM; i++) {
    normSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(normSq) || 1;
  const out = new Array<number>(EMBEDDING_DIM);
  for (let i = 0; i < EMBEDDING_DIM; i++) {
    out[i] = Number((vec[i] / norm).toFixed(5));
  }
  return out;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;
  let dot = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return Math.max(0, Math.min(1, Number(dot.toFixed(4))));
}

export function computeBilingualSemanticSimilarity(textA: string, textB: string): {
  cosineScore: number;
  sharedBridgeConcepts: string[];
  sharedTokens: string[];
} {
  const tokA = tokenizeBilingual(textA);
  const tokB = new Set(tokenizeBilingual(textB));
  const sharedTokens: string[] = [];
  const sharedBridgeConcepts: string[] = [];

  for (const t of tokA) {
    if (tokB.has(t)) {
      if (t.startsWith("__bridge_")) {
        sharedBridgeConcepts.push(t.replace("__bridge_", ""));
      } else {
        sharedTokens.push(t);
      }
    }
  }

  const embA = computeMultilingualEmbedding(textA);
  const embB = computeMultilingualEmbedding(textB);
  const cosineScore = cosineSimilarity(embA, embB);

  return {
    cosineScore,
    sharedBridgeConcepts,
    sharedTokens: sharedTokens.slice(0, 8),
  };
}
