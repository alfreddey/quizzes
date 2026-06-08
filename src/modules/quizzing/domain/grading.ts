import type { AnswerInput, QuestionResult } from "./attempt";
import type { Question } from "./question";
import { isObjective } from "./quiz-format";

/** Lower-cases, collapses whitespace, and strips trivial punctuation. */
export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[\s]+/g, " ")
    .replace(/[.,;:!?'"`]+$/g, "")
    .trim();
}

/** Parses a number from loose human input (handles commas, $, %, spaces). */
function parseNumeric(value: string): number | null {
  const cleaned = value.replace(/[,$\s%]/g, "");
  if (cleaned === "" || !/^[-+]?\d*\.?\d+(e[-+]?\d+)?$/i.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Numeric equality with a relative tolerance for floating-point answers. */
function numericEqual(a: string, b: string): boolean {
  const na = parseNumeric(a);
  const nb = parseNumeric(b);
  if (na === null || nb === null) return false;
  const diff = Math.abs(na - nb);
  const scale = Math.max(1, Math.abs(na), Math.abs(nb));
  return diff <= 1e-9 * scale || diff < 1e-6;
}

/**
 * Deterministically grades an objective question (mcq, true_false, math).
 * Throws if called for an AI-graded format — callers must route those through
 * the {@link AnswerGrader} port instead. This is the pure scoring core.
 */
export function gradeObjective(question: Question, answer: AnswerInput): QuestionResult {
  if (!isObjective(question.format)) {
    throw new Error(`gradeObjective called for AI-graded format: ${question.format}`);
  }

  const base = {
    questionId: question.id,
    format: question.format,
    maxPoints: question.points,
    expected: question.correctAnswer,
    feedback: question.explanation,
  };

  // Option-based: compare the selected index.
  if (question.options && typeof question.correctOptionIndex === "number") {
    const correct = answer.selectedOptionIndex === question.correctOptionIndex;
    return {
      ...base,
      correct,
      awardedPoints: correct ? question.points : 0,
      given:
        answer.selectedOptionIndex != null
          ? question.options[answer.selectedOptionIndex]
          : undefined,
    };
  }

  // Math: normalised string match OR numeric equivalence.
  const given = (answer.text ?? "").trim();
  const expected = question.correctAnswer ?? "";
  const correct =
    given.length > 0 &&
    (normalizeAnswer(given) === normalizeAnswer(expected) ||
      numericEqual(given, expected));

  return {
    ...base,
    correct,
    awardedPoints: correct ? question.points : 0,
    given: given || undefined,
  };
}

/** Partitions a quiz's questions into objective vs. AI-graded buckets. */
export function partitionByGrading<T extends { format: Question["format"] }>(
  questions: T[],
): { objective: T[]; ai: T[] } {
  const objective: T[] = [];
  const ai: T[] = [];
  for (const q of questions) (isObjective(q.format) ? objective : ai).push(q);
  return { objective, ai };
}
