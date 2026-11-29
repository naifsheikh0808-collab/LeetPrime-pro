import { TIER1, TIER2 } from "./company-tiers";
import { SCORING_WEIGHTS } from "./constants";
import type { Difficulty, Timeframe } from "./types";

/**
 * Canonical 5-Factor Priority Score Engine (Calibrated 1.00 – 100.00)
 *
 * Factor weights sum to 100 points (derived from SCORING_WEIGHTS):
 *   1. Demand & Company Tier Reach  (48 pts): log-blended weighted company count (T1=1.6x, T2=1.15x, T3=0.75x)
 *   2. Interview Recency Urgency    (22 pts): 30d=22.0 > 3m=15.84 > 6m=10.12 > 6m+=5.28 > all=2.0
 *   3. Interview Frequency Signal   (15 pts): peak + mean upstream CSV frequency (or curated/tier fallback)
 *   4. Pattern & Curated Importance (10 pts): seed.ts curated=10.0 > Core=7.2 > Specialized=5.5 > SQL=5.0 > General=1.0
 *   5. Balanced Difficulty Yield     (5 pts): Medium=5.0, Hard=4.2, Easy=3.0 (no acceptance-rate loophole)
 */
export const PRIORITY_FACTOR_MAX = {
  demandReach: Math.round(SCORING_WEIGHTS.companyDemandReach * 100),
  recencyUrgency: Math.round(SCORING_WEIGHTS.recencyUrgency * 100),
  interviewFrequency: Math.round(SCORING_WEIGHTS.interviewFrequency * 100),
  patternSignificance: Math.round(SCORING_WEIGHTS.patternSignificance * 100),
  difficultyYield: Math.round(SCORING_WEIGHTS.difficultyYield * 100),
} as const;

export const CORE_ALGORITHMIC_PATTERNS = new Set([
  "Two Pointers",
  "Fast & Slow Pointers",
  "Sliding Window",
  "Kadane's Algorithm",
  "Prefix Sum",
  "Merge Intervals",
  "In-place Linked List Reversal",
  "Stack",
  "Hash Maps / Hash Sets",
  "Binary Search",
  "Heap / Priority Queue",
  "Backtracking",
  "Binary Tree & BST",
  "Graph DFS/BFS",
  "Greedy Algorithms",
  "Dynamic Programming",
  "Monotonic Stack & Queue",
  "Trie (Prefix Tree)",
  "Topological Sort",
  "Union-Find / Disjoint Set (DSU)",
]);

export interface PriorityInput {
  externalId: string;
  difficulty: Difficulty | string;
  companies: string[];
  timeframes: (Timeframe | string)[];
  primaryPattern: string | null;
}

export function getWeightedCompanyDemand(companies: string[]): number {
  let weighted = 0;
  for (const c of companies) {
    const k = c.toLowerCase();
    if (TIER1.has(k)) weighted += 1.6;
    else if (TIER2.has(k)) weighted += 1.15;
    else weighted += 0.75;
  }
  return weighted;
}

export function getRecencyNormalized(timeframes: (Timeframe | string)[]): number {
  const tfs = new Set(timeframes);
  if (tfs.has("30d")) return 1.0;
  if (tfs.has("3m")) return 0.72;
  if (tfs.has("6m")) return 0.46;
  if (tfs.has("6m+")) return 0.24;
  return 2.0 / 22.0; // 2.0 pts out of 22 for evergreen `all`-only
}

export function getPatternSignificancePoints(
  primaryPattern: string | null,
  isCurated: boolean
): number {
  if (isCurated) return PRIORITY_FACTOR_MAX.patternSignificance; // 10.0
  if (primaryPattern && CORE_ALGORITHMIC_PATTERNS.has(primaryPattern)) return 7.2;
  if (primaryPattern === "SQL") return 5.0;
  if (primaryPattern === "General DSA" || !primaryPattern) return 1.0;
  return 5.5; // Specialized Tier-2 patterns (Bit Manipulation, Matrix, Design, Segment Trees)
}

export function getDifficultyYieldPoints(difficulty: Difficulty | string): number {
  if (difficulty === "Medium") return PRIORITY_FACTOR_MAX.difficultyYield; // 5.0
  if (difficulty === "Hard") return 4.2;
  return 3.0; // Easy fundamentals stay balanced without 0.8x global compression
}

/**
 * Computes calibrated 1.00–100.00 score (2 decimal places).
 */
export function computeProblemPriorityScore(
  problem: PriorityInput,
  opts: {
    maxWeightedDemand: number;
    isCurated: boolean;
    csvFreqStats?: { maxFreq: number; meanFreq: number } | null;
  }
): number {
  const weightedCo = getWeightedCompanyDemand(problem.companies || []);
  const maxW = Math.max(1, opts.maxWeightedDemand);

  const logNorm = Math.log1p(weightedCo) / Math.log1p(maxW);
  const linNorm = Math.min(1, weightedCo / maxW);
  const demandPts = PRIORITY_FACTOR_MAX.demandReach * (0.72 * logNorm + 0.28 * linNorm);

  const recencyPts = PRIORITY_FACTOR_MAX.recencyUrgency * getRecencyNormalized(problem.timeframes || []);

  let freqNorm: number;
  if (opts.csvFreqStats) {
    freqNorm = Math.min(
      1,
      0.55 * (opts.csvFreqStats.maxFreq / 100) + 0.45 * (opts.csvFreqStats.meanFreq / 100)
    );
  } else if (opts.isCurated) {
    freqNorm = Math.min(0.85, 0.45 + logNorm * 0.4);
  } else {
    freqNorm = Math.min(0.6, logNorm * 0.6);
  }
  const freqPts = PRIORITY_FACTOR_MAX.interviewFrequency * freqNorm;

  const patPts = getPatternSignificancePoints(problem.primaryPattern, opts.isCurated);
  const diffPts = getDifficultyYieldPoints(problem.difficulty);

  const total = demandPts + recencyPts + freqPts + patPts + diffPts;
  return Number(Math.min(100, Math.max(1, total)).toFixed(2));
}

/** Formats priority score cleanly on 1.00–100.00 with 2 decimal places. */
export function formatPriorityScore(score: number | null | undefined): string {
  if (typeof score !== "number" || !Number.isFinite(score)) return "1.00";
  const clamped = Math.min(100, Math.max(1, score));
  return clamped.toFixed(2);
}

/** Semantic tier label for UI trust & visual scannability. */
export function getPriorityTier(score: number): {
  label: "Essential" | "High Yield" | "Standard" | "Niche";
  className: string;
} {
  if (score >= 75) {
    return {
      label: "Essential",
      className: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
    };
  }
  if (score >= 55) {
    return {
      label: "High Yield",
      className: "bg-violet-500/15 text-violet-300 border-violet-500/30",
    };
  }
  if (score >= 35) {
    return {
      label: "Standard",
      className: "bg-sky-500/15 text-sky-300 border-sky-500/30",
    };
  }
  return {
    label: "Niche",
    className: "bg-zinc-800/80 text-zinc-400 border-zinc-700/60",
  };
}
