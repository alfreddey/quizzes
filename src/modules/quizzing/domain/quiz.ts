import { invariant } from "./errors";
import { newId, nowIso } from "./ids";
import { createQuestion, type CreateQuestionInput, type Question } from "./question";
import { isDifficulty, type Difficulty } from "./difficulty";
import type { QuizFormat } from "./quiz-format";

export type QuizSource = "ai" | "manual";

/**
 * The Quiz aggregate root. It owns its questions and is the only entity
 * persisted by the repository. All mutations go through the pure functions
 * below so invariants and the `updatedAt` stamp stay consistent.
 */
export interface Quiz {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly topic: string;
  readonly difficulty: Difficulty;
  readonly questions: Question[];
  readonly tags: string[];
  readonly source: QuizSource;
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface CreateQuizInput {
  title: string;
  description?: string;
  topic?: string;
  difficulty: Difficulty;
  questions: CreateQuestionInput[];
  tags?: string[];
  source?: QuizSource;
  id?: string;
  createdAt?: string;
}

function cleanTags(tags: string[] | undefined): string[] {
  return Array.from(
    new Set((tags ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean)),
  ).slice(0, 8);
}

export function createQuiz(input: CreateQuizInput): Quiz {
  const title = input.title?.trim();
  invariant(!!title, "A quiz must have a title.");
  invariant(isDifficulty(input.difficulty), "A quiz must have a valid difficulty.");
  invariant(
    Array.isArray(input.questions) && input.questions.length >= 1,
    "A quiz must contain at least one question.",
  );

  const questions = input.questions.map(createQuestion);
  const timestamp = nowIso();

  return {
    id: input.id ?? newId("quiz"),
    title,
    description: input.description?.trim() ?? "",
    topic: input.topic?.trim() || title,
    difficulty: input.difficulty,
    questions,
    tags: cleanTags(input.tags),
    source: input.source ?? "manual",
    createdAt: input.createdAt ?? timestamp,
    updatedAt: timestamp,
  };
}

export type QuizPatch = Partial<
  Pick<CreateQuizInput, "title" | "description" | "topic" | "difficulty" | "tags">
> & { questions?: CreateQuizInput["questions"] };

/** Returns a new Quiz with the patch applied and a fresh `updatedAt`. */
export function updateQuiz(quiz: Quiz, patch: QuizPatch): Quiz {
  return createQuiz({
    id: quiz.id,
    createdAt: quiz.createdAt,
    source: quiz.source,
    title: patch.title ?? quiz.title,
    description: patch.description ?? quiz.description,
    topic: patch.topic ?? quiz.topic,
    difficulty: patch.difficulty ?? quiz.difficulty,
    tags: patch.tags ?? quiz.tags,
    questions:
      patch.questions ??
      quiz.questions.map((q) => ({ ...q })),
  });
}

export function totalPoints(quiz: Quiz): number {
  return quiz.questions.reduce((sum, q) => sum + q.points, 0);
}

/** The distinct formats present in the quiz, in canonical order of appearance. */
export function quizFormats(quiz: Quiz): QuizFormat[] {
  return Array.from(new Set(quiz.questions.map((q) => q.format)));
}

export function questionCount(quiz: Quiz): number {
  return quiz.questions.length;
}
