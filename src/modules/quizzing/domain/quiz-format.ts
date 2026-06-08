/**
 * The set of question formats the product supports. Each format declares how
 * it is graded — `objective` formats are scored deterministically in the
 * domain, `ai` formats are graded by the language model against a rubric.
 */
export const QUIZ_FORMATS = [
  "mcq",
  "true_false",
  "math",
  "short_answer",
  "scenario",
  "problem_statement",
] as const;

export type QuizFormat = (typeof QUIZ_FORMATS)[number];

export type GradingStrategy = "objective" | "ai";

export interface FormatMeta {
  readonly label: string;
  readonly short: string;
  readonly description: string;
  readonly grading: GradingStrategy;
  /** Whether the question carries a fixed list of options to choose from. */
  readonly hasOptions: boolean;
  readonly glyph: string;
}

export const FORMAT_META: Record<QuizFormat, FormatMeta> = {
  mcq: {
    label: "Multiple choice",
    short: "MCQ",
    description: "Pick the one right option from several.",
    grading: "objective",
    hasOptions: true,
    glyph: "◓",
  },
  true_false: {
    label: "True / False",
    short: "T/F",
    description: "A claim that is either true or false.",
    grading: "objective",
    hasOptions: true,
    glyph: "◑",
  },
  math: {
    label: "Math problem",
    short: "Math",
    description: "Compute a value; graded on the final answer.",
    grading: "objective",
    hasOptions: false,
    glyph: "∑",
  },
  short_answer: {
    label: "Q & A",
    short: "Q&A",
    description: "A short written answer, graded against a model answer.",
    grading: "ai",
    hasOptions: false,
    glyph: "✎",
  },
  scenario: {
    label: "Scenario",
    short: "Scenario",
    description: "A situation to reason through and respond to.",
    grading: "ai",
    hasOptions: false,
    glyph: "◈",
  },
  problem_statement: {
    label: "Problem statement",
    short: "Problem",
    description: "An open problem to frame and solve in prose.",
    grading: "ai",
    hasOptions: false,
    glyph: "❖",
  },
};

export function isQuizFormat(value: unknown): value is QuizFormat {
  return (
    typeof value === "string" && (QUIZ_FORMATS as readonly string[]).includes(value)
  );
}

export function isObjective(format: QuizFormat): boolean {
  return FORMAT_META[format].grading === "objective";
}

export function needsAiGrading(format: QuizFormat): boolean {
  return FORMAT_META[format].grading === "ai";
}
