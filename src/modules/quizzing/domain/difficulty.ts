/**
 * Difficulty is a value object of the Quizzing context. The ordered tuple
 * doubles as the canonical sort/scale order (gentlest → hardest).
 */
export const DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;

export type Difficulty = (typeof DIFFICULTIES)[number];

export interface DifficultyMeta {
  readonly label: string;
  readonly blurb: string;
  /** Hint passed to the generator to calibrate cognitive load. */
  readonly guidance: string;
  /** Design token name used by the UI for accenting. */
  readonly accent: "moss" | "ochre" | "clay" | "indigo";
  readonly rank: number;
}

export const DIFFICULTY_META: Record<Difficulty, DifficultyMeta> = {
  easy: {
    label: "Gentle",
    blurb: "Warm-up recall — definitions and the obvious moves.",
    guidance:
      "Beginner level. Focus on recall, definitions, and single-step reasoning. Keep wording plain.",
    accent: "moss",
    rank: 0,
  },
  medium: {
    label: "Balanced",
    blurb: "Apply ideas, connect a couple of dots.",
    guidance:
      "Intermediate level. Require applying concepts and light multi-step reasoning. Avoid trick questions.",
    accent: "ochre",
    rank: 1,
  },
  hard: {
    label: "Spicy",
    blurb: "Analyse, compare, and reason under nuance.",
    guidance:
      "Advanced level. Require analysis, comparison, and multi-step reasoning with plausible distractors.",
    accent: "clay",
    rank: 2,
  },
  expert: {
    label: "Formidable",
    blurb: "Edge cases, synthesis, and the deep cuts.",
    guidance:
      "Expert level. Require synthesis, edge-case handling, and subtle distinctions a specialist would catch.",
    accent: "indigo",
    rank: 3,
  },
};

export function isDifficulty(value: unknown): value is Difficulty {
  return (
    typeof value === "string" && (DIFFICULTIES as readonly string[]).includes(value)
  );
}
