import { generateObject } from "ai";
import type { AnswerGrader, GradedItem, GradingItem } from "../../application/ports";
import { geminiModel } from "./model";
import { gradedItemsSchema } from "./schemas";

function buildPrompt(items: GradingItem[]): string {
  const blocks = items
    .map((it, i) =>
      [
        `### Item ${i + 1} (questionId: ${it.questionId}, maxPoints: ${it.maxPoints})`,
        `QUESTION: ${it.prompt}`,
        it.modelAnswer ? `MODEL ANSWER: ${it.modelAnswer}` : "MODEL ANSWER: (none provided)",
        it.rubric ? `RUBRIC: ${it.rubric}` : "RUBRIC: Award credit for an accurate, relevant answer.",
        `TAKER RESPONSE: ${it.response || "(blank)"}`,
      ].join("\n"),
    )
    .join("\n\n");

  return [
    `You are a fair, encouraging grader. Grade each open-ended response below.`,
    `For each item award points from 0 to its maxPoints, judging substance over wording.`,
    `Award 0 for blank or off-topic responses. Set "correct" true when the answer earns`,
    `at least 60% of maxPoints. Keep feedback to one or two specific, kind sentences.`,
    `Return one grade object per item, echoing its questionId exactly.`,
    ``,
    blocks,
  ].join("\n");
}

/** Real grader backed by Gemini for open-ended formats. */
export class GeminiAnswerGrader implements AnswerGrader {
  readonly kind = "gemini" as const;

  async grade(items: GradingItem[]): Promise<GradedItem[]> {
    if (items.length === 0) return [];

    const { object } = await generateObject({
      model: geminiModel(),
      schema: gradedItemsSchema,
      prompt: buildPrompt(items),
    });

    const byId = new Map(object.grades.map((g) => [g.questionId, g]));

    // Reconcile against the requested items so a missing/extra grade can't
    // desync scoring — every item gets exactly one clamped result.
    return items.map((it) => {
      const g = byId.get(it.questionId);
      const awarded = Math.max(0, Math.min(it.maxPoints, Math.round(g?.awardedPoints ?? 0)));
      return {
        questionId: it.questionId,
        awardedPoints: awarded,
        correct: g?.correct ?? awarded >= it.maxPoints * 0.6,
        feedback: g?.feedback ?? "Graded.",
      };
    });
  }
}
