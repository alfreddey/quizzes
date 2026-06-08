import { invariant } from "./errors";
import { newId } from "./ids";
import {
  FORMAT_META,
  isObjective,
  isQuizFormat,
  type QuizFormat,
} from "./quiz-format";

/**
 * A single question within a quiz. The shape is intentionally flat so it
 * serialises cleanly to localStorage and over the wire. Per-format invariants
 * are enforced by {@link createQuestion} rather than the type system, keeping
 * the persisted document simple while still guaranteeing a valid aggregate.
 */
export interface Question {
  readonly id: string;
  readonly format: QuizFormat;
  /** The question / scenario / problem text shown to the taker. */
  readonly prompt: string;
  /** Choices for option-based formats (mcq, true_false). */
  readonly options?: string[];
  /** Index into `options` of the correct choice. */
  readonly correctOptionIndex?: number;
  /** Canonical answer: exact value for math, model answer for AI formats. */
  readonly correctAnswer?: string;
  /** Why the answer is correct — surfaced after grading. */
  readonly explanation?: string;
  /** Grading guidance handed to the AI grader for `ai` formats. */
  readonly rubric?: string;
  readonly points: number;
}

export interface CreateQuestionInput {
  format: QuizFormat;
  prompt: string;
  options?: string[];
  correctOptionIndex?: number;
  correctAnswer?: string;
  explanation?: string;
  rubric?: string;
  points?: number;
  id?: string;
}

const DEFAULT_POINTS = 10;

export function createQuestion(input: CreateQuestionInput): Question {
  invariant(isQuizFormat(input.format), `Unknown question format: ${input.format}`);
  const prompt = input.prompt?.trim();
  invariant(!!prompt, "A question must have a prompt.");

  const meta = FORMAT_META[input.format];
  const points = input.points ?? DEFAULT_POINTS;
  invariant(points > 0, "A question must be worth more than zero points.");

  const base = {
    id: input.id ?? newId("q"),
    format: input.format,
    prompt,
    explanation: input.explanation?.trim() || undefined,
    points,
  };

  if (meta.hasOptions) {
    const options = (input.options ?? []).map((o) => o.trim()).filter(Boolean);
    invariant(options.length >= 2, "An option-based question needs at least two options.");
    const idx = input.correctOptionIndex ?? -1;
    invariant(
      Number.isInteger(idx) && idx >= 0 && idx < options.length,
      "correctOptionIndex must point at one of the options.",
    );
    return {
      ...base,
      options,
      correctOptionIndex: idx,
      correctAnswer: options[idx],
    };
  }

  if (isObjective(input.format)) {
    // math: a deterministic exact answer is required.
    const answer = input.correctAnswer?.trim();
    invariant(!!answer, "A math question needs a correct answer.");
    return { ...base, correctAnswer: answer };
  }

  // AI-graded formats: a model answer + optional rubric guide the grader.
  return {
    ...base,
    correctAnswer: input.correctAnswer?.trim() || undefined,
    rubric: input.rubric?.trim() || undefined,
  };
}
