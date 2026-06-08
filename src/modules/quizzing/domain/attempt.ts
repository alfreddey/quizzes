import type { QuizFormat } from "./quiz-format";

/** What the taker submitted for a single question. */
export interface AnswerInput {
  questionId: string;
  /** For option-based formats. */
  selectedOptionIndex?: number;
  /** For free-text / math formats. */
  text?: string;
}

/** The graded outcome for a single question. */
export interface QuestionResult {
  questionId: string;
  format: QuizFormat;
  correct: boolean;
  awardedPoints: number;
  maxPoints: number;
  /** Narrative feedback — from the rubric for AI formats, or the explanation. */
  feedback?: string;
  /** The canonical answer, surfaced in the review screen. */
  expected?: string;
  /** What the taker actually answered, normalised for display. */
  given?: string;
}

export interface Score {
  earned: number;
  max: number;
  /** 0–100, rounded. */
  percentage: number;
  correctCount: number;
  total: number;
}

export interface Attempt {
  id: string;
  quizId: string;
  startedAt: string;
  submittedAt: string;
  results: QuestionResult[];
  score: Score;
}

export function buildScore(results: QuestionResult[]): Score {
  const earned = results.reduce((s, r) => s + r.awardedPoints, 0);
  const max = results.reduce((s, r) => s + r.maxPoints, 0);
  const correctCount = results.filter((r) => r.correct).length;
  return {
    earned: Math.round(earned * 100) / 100,
    max,
    percentage: max === 0 ? 0 : Math.round((earned / max) * 100),
    correctCount,
    total: results.length,
  };
}

/** A playful band label for a final percentage — used by the score screen. */
export function scoreBand(percentage: number): { label: string; note: string } {
  if (percentage >= 90) return { label: "Luminous", note: "Near-flawless. Show-off." };
  if (percentage >= 75) return { label: "Solid", note: "Strong grasp with a few gaps." };
  if (percentage >= 50) return { label: "Getting there", note: "The shape is forming." };
  if (percentage >= 25) return { label: "Sketchy", note: "Worth another pass." };
  return { label: "Raw clay", note: "Everything starts somewhere." };
}
