import type { AnswerGrader, GradedItem, GradingItem } from "../../application/ports";

/**
 * Key-free grader for open-ended formats. It uses a transparent heuristic —
 * response length and overlap with the model answer's keywords — so scores feel
 * reasonable offline. Replaced by {@link GeminiAnswerGrader} when a key is set.
 */
export class MockAnswerGrader implements AnswerGrader {
  readonly kind = "mock" as const;

  async grade(items: GradingItem[]): Promise<GradedItem[]> {
    return items.map((it) => {
      const response = it.response.trim();
      if (response.length === 0) {
        return {
          questionId: it.questionId,
          awardedPoints: 0,
          correct: false,
          feedback: "No answer was given.",
        };
      }

      const keywords = (it.modelAnswer ?? it.prompt)
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 4);
      const responseWords = new Set(response.toLowerCase().split(/\W+/));
      const overlap =
        keywords.length === 0
          ? 0
          : keywords.filter((k) => responseWords.has(k)).length / keywords.length;

      // Blend keyword overlap with an effort signal (length), capped at 1.
      const effort = Math.min(1, response.split(/\s+/).length / 25);
      const ratio = Math.min(1, 0.5 * overlap + 0.5 * effort);
      const awarded = Math.round(it.maxPoints * ratio);

      return {
        questionId: it.questionId,
        awardedPoints: awarded,
        correct: ratio >= 0.6,
        feedback:
          ratio >= 0.6
            ? "Solid answer — covers the key ideas. (Heuristic grade — add a Gemini key for real feedback.)"
            : "Partial — try to address more of the model answer's key points. (Heuristic grade.)",
      };
    });
  }
}
