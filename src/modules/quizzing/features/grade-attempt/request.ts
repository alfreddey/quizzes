import { z } from "zod";
import { QUIZ_FORMATS } from "../../domain/quiz-format";
import type { GradingItem } from "../../application/ports";

/** Validates the inbound /api/grade request body. */
export const gradeRequestSchema = z.object({
  items: z
    .array(
      z.object({
        questionId: z.string(),
        format: z.enum(QUIZ_FORMATS),
        prompt: z.string(),
        modelAnswer: z.string().optional(),
        rubric: z.string().optional(),
        maxPoints: z.number().int().positive(),
        response: z.string(),
      }),
    )
    .max(20),
});

export function parseGradingItems(body: unknown): GradingItem[] {
  return gradeRequestSchema.parse(body).items;
}
