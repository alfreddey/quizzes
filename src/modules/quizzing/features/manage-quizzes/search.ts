import type { Difficulty } from "../../domain/difficulty";
import type { QuizFormat } from "../../domain/quiz-format";
import { quizFormats, type Quiz, type QuizSource } from "../../domain/quiz";

export interface QuizFilter {
  query: string;
  difficulty: Difficulty | "all";
  format: QuizFormat | "all";
  source: QuizSource | "all";
}

export const EMPTY_FILTER: QuizFilter = {
  query: "",
  difficulty: "all",
  format: "all",
  source: "all",
};

/** Pure, isomorphic search + filter over the quiz collection. */
export function filterQuizzes(quizzes: Quiz[], filter: QuizFilter): Quiz[] {
  const q = filter.query.trim().toLowerCase();

  return quizzes.filter((quiz) => {
    if (filter.difficulty !== "all" && quiz.difficulty !== filter.difficulty) return false;
    if (filter.source !== "all" && quiz.source !== filter.source) return false;
    if (filter.format !== "all" && !quizFormats(quiz).includes(filter.format)) return false;

    if (q.length > 0) {
      const haystack = [
        quiz.title,
        quiz.description,
        quiz.topic,
        ...quiz.tags,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export function isFilterActive(filter: QuizFilter): boolean {
  return (
    filter.query.trim() !== "" ||
    filter.difficulty !== "all" ||
    filter.format !== "all" ||
    filter.source !== "all"
  );
}
