import { z } from "zod";
import { QUIZ_FORMATS } from "../../domain/quiz-format";

/**
 * Generation schema. Every field is *required* (no optionals) because Gemini's
 * structured-output mode handles fixed schemas far more reliably than optional
 * ones. Sentinel values — empty arrays/strings and a -1 index — stand in for
 * "not applicable", and the generator normalises them back into the domain
 * shape afterwards.
 */
export const generatedQuestionSchema = z.object({
  format: z.enum(QUIZ_FORMATS).describe("The question format."),
  prompt: z.string().describe("The question, scenario, or problem text."),
  options: z
    .array(z.string())
    .describe("2–5 answer choices for mcq/true_false; an empty array otherwise."),
  correctOptionIndex: z
    .number()
    .int()
    .describe("Index of the correct option, or -1 when there are no options."),
  correctAnswer: z
    .string()
    .describe(
      "Exact answer for math; a concise model answer for written formats; '' if N/A.",
    ),
  explanation: z.string().describe("A short explanation of why the answer is correct."),
  rubric: z
    .string()
    .describe("Grading guidance for AI-graded formats; '' for objective formats."),
});

export const generatedQuizSchema = z.object({
  title: z.string().describe("A short, evocative quiz title."),
  description: z.string().describe("One or two sentences describing the quiz."),
  tags: z.array(z.string()).describe("3–6 lowercase topic tags."),
  questions: z.array(generatedQuestionSchema),
});

export type GeneratedQuiz = z.infer<typeof generatedQuizSchema>;
export type GeneratedQuestion = z.infer<typeof generatedQuestionSchema>;

/** Grading schema for the AI-graded items. */
export const gradedItemsSchema = z.object({
  grades: z.array(
    z.object({
      questionId: z.string(),
      awardedPoints: z.number().describe("Points awarded, between 0 and maxPoints."),
      correct: z.boolean().describe("Whether the response is substantially correct."),
      feedback: z.string().describe("One or two sentences of constructive feedback."),
    }),
  ),
});

export type GradedItemsOutput = z.infer<typeof gradedItemsSchema>;
