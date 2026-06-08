import type { GradedItem, GradingItem } from "../../application/ports";
import {
  buildScore,
  type AnswerInput,
  type Attempt,
  type QuestionResult,
} from "../../domain/attempt";
import { gradeObjective } from "../../domain/grading";
import { newId, nowIso } from "../../domain/ids";
import { isObjective, needsAiGrading } from "../../domain/quiz-format";
import type { Quiz } from "../../domain/quiz";

/**
 * Client-side orchestration for taking a quiz. Objective questions are graded
 * locally in the domain; open-ended ones are sent to the AI grader via the API.
 * These helpers keep the take-quiz UI declarative and free of scoring logic.
 */

/** Builds the AI-grading payload for the open-ended questions only. */
export function collectAiItems(quiz: Quiz, answers: Map<string, AnswerInput>): GradingItem[] {
  return quiz.questions
    .filter((q) => needsAiGrading(q.format))
    .map((q) => ({
      questionId: q.id,
      format: q.format,
      prompt: q.prompt,
      modelAnswer: q.correctAnswer,
      rubric: q.rubric,
      maxPoints: q.points,
      response: answers.get(q.id)?.text ?? "",
    }));
}

/**
 * Assembles the final {@link Attempt} from the user's answers plus the AI grades
 * returned by the server, preserving the quiz's question order.
 */
export function composeAttempt(
  quiz: Quiz,
  answers: Map<string, AnswerInput>,
  aiGrades: GradedItem[],
  startedAt: string,
): Attempt {
  const aiById = new Map(aiGrades.map((g) => [g.questionId, g]));

  const results: QuestionResult[] = quiz.questions.map((q) => {
    const answer = answers.get(q.id) ?? { questionId: q.id };

    if (isObjective(q.format)) {
      return gradeObjective(q, answer);
    }

    const grade = aiById.get(q.id);
    return {
      questionId: q.id,
      format: q.format,
      correct: grade?.correct ?? false,
      awardedPoints: grade?.awardedPoints ?? 0,
      maxPoints: q.points,
      feedback: grade?.feedback ?? q.explanation,
      expected: q.correctAnswer,
      given: answer.text || undefined,
    };
  });

  return {
    id: newId("attempt"),
    quizId: quiz.id,
    startedAt,
    submittedAt: nowIso(),
    results,
    score: buildScore(results),
  };
}
