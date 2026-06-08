import type { Difficulty } from "../domain/difficulty";
import type { QuizFormat } from "../domain/quiz-format";
import type { CreateQuizInput, Quiz } from "../domain/quiz";

/**
 * Persistence port for the Quiz aggregate. The localStorage adapter is the
 * production implementation; the interface keeps the slices ignorant of where
 * quizzes actually live, so swapping in a server DB later is a one-file change.
 */
export interface QuizRepository {
  list(): Promise<Quiz[]>;
  getById(id: string): Promise<Quiz | null>;
  save(quiz: Quiz): Promise<void>;
  remove(id: string): Promise<void>;
}

/** What the user asks the generator to make. */
export interface GenerationSpec {
  prompt: string;
  difficulty: Difficulty;
  formats: QuizFormat[];
  questionCount: number;
  /** Optional title hint; the generator may improve on it. */
  title?: string;
}

/**
 * Generation port. Returns a {@link CreateQuizInput} (un-persisted domain
 * input) rather than a `Quiz`, so the calling slice owns identity + timestamps.
 */
export interface QuizGenerator {
  generate(spec: GenerationSpec): Promise<CreateQuizInput>;
  /** Whether this implementation is backed by a real model (vs. a stub). */
  readonly kind: "gemini" | "mock";
}

/** One AI-graded item: the question, its rubric, and what the taker wrote. */
export interface GradingItem {
  questionId: string;
  format: QuizFormat;
  prompt: string;
  modelAnswer?: string;
  rubric?: string;
  maxPoints: number;
  response: string;
}

export interface GradedItem {
  questionId: string;
  awardedPoints: number;
  correct: boolean;
  feedback: string;
}

/** AI grading port for open-ended formats (Q&A, scenario, problem statement). */
export interface AnswerGrader {
  grade(items: GradingItem[]): Promise<GradedItem[]>;
  readonly kind: "gemini" | "mock";
}
