import { z } from "zod";
import { DIFFICULTIES } from "../../domain/difficulty";
import { QUIZ_FORMATS } from "../../domain/quiz-format";
import type { GenerationSpec } from "../../application/ports";

/** Validates the inbound /api/generate request body into a {@link GenerationSpec}. */
export const generateRequestSchema = z.object({
  prompt: z.string().trim().min(3, "Describe what the quiz should cover.").max(4000),
  difficulty: z.enum(DIFFICULTIES),
  formats: z.array(z.enum(QUIZ_FORMATS)).min(1, "Pick at least one format."),
  questionCount: z.number().int().min(1).max(20),
  title: z.string().trim().max(120).optional(),
});

export function parseGenerationSpec(body: unknown): GenerationSpec {
  return generateRequestSchema.parse(body);
}
