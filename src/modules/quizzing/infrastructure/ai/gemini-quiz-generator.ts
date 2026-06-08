import { generateObject } from "ai";
import type { GenerationSpec, QuizGenerator } from "../../application/ports";
import type { CreateQuizInput } from "../../domain/quiz";
import type { CreateQuestionInput } from "../../domain/question";
import { DIFFICULTY_META } from "../../domain/difficulty";
import { FORMAT_META, isObjective } from "../../domain/quiz-format";
import { geminiModel } from "./model";
import { generatedQuizSchema, type GeneratedQuestion } from "./schemas";

const POINTS_BY_DIFFICULTY = { easy: 8, medium: 10, hard: 12, expert: 15 } as const;

function buildPrompt(spec: GenerationSpec): string {
  const diff = DIFFICULTY_META[spec.difficulty];
  const formatLines = spec.formats
    .map((f) => `- ${FORMAT_META[f].label} ("${f}"): ${FORMAT_META[f].description}`)
    .join("\n");

  return [
    `You are an expert quiz author. Create a ${spec.questionCount}-question quiz.`,
    ``,
    `TOPIC / SOURCE PROMPT:\n"""${spec.prompt}"""`,
    ``,
    `DIFFICULTY: ${diff.label}. ${diff.guidance}`,
    ``,
    `Use ONLY these question formats, mixing them across the quiz:`,
    formatLines,
    ``,
    `RULES:`,
    `- For "mcq": provide 4 plausible options and set correctOptionIndex (0-based). Exactly one correct.`,
    `- For "true_false": options MUST be exactly ["True","False"] and set correctOptionIndex.`,
    `- For "math": options=[], correctOptionIndex=-1, correctAnswer = the exact final value only.`,
    `- For "short_answer"/"scenario"/"problem_statement": options=[], correctOptionIndex=-1,`,
    `  correctAnswer = a concise model answer, and rubric = what a full-credit answer must contain.`,
    `- Every question needs a one-sentence "explanation".`,
    `- Keep prompts self-contained and unambiguous. Vary the formats listed above.`,
    `- Match the requested difficulty precisely.`,
  ].join("\n");
}

/** Maps one generated question (with sentinels) onto domain input. */
function toQuestionInput(
  g: GeneratedQuestion,
  difficulty: GenerationSpec["difficulty"],
): CreateQuestionInput {
  const meta = FORMAT_META[g.format];
  const points = POINTS_BY_DIFFICULTY[difficulty];

  if (meta.hasOptions) {
    return {
      format: g.format,
      prompt: g.prompt,
      options: g.options,
      correctOptionIndex: g.correctOptionIndex,
      explanation: g.explanation || undefined,
      points,
    };
  }

  if (isObjective(g.format)) {
    return {
      format: g.format,
      prompt: g.prompt,
      correctAnswer: g.correctAnswer,
      explanation: g.explanation || undefined,
      points,
    };
  }

  return {
    format: g.format,
    prompt: g.prompt,
    correctAnswer: g.correctAnswer || undefined,
    rubric: g.rubric || undefined,
    explanation: g.explanation || undefined,
    points,
  };
}

/** Real generator backed by Gemini via the Vercel AI SDK. */
export class GeminiQuizGenerator implements QuizGenerator {
  readonly kind = "gemini" as const;

  async generate(spec: GenerationSpec): Promise<CreateQuizInput> {
    const { object } = await generateObject({
      model: geminiModel(),
      schema: generatedQuizSchema,
      prompt: buildPrompt(spec),
    });

    const questions = object.questions
      .map((q) => toQuestionInput(q, spec.difficulty))
      .slice(0, spec.questionCount);

    return {
      title: object.title || spec.title || spec.prompt.slice(0, 60),
      description: object.description,
      topic: spec.title || object.title,
      difficulty: spec.difficulty,
      tags: object.tags,
      questions,
      source: "ai",
    };
  }
}
