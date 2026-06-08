import type { GenerationSpec, QuizGenerator } from "../../application/ports";
import type { CreateQuizInput } from "../../domain/quiz";
import type { CreateQuestionInput } from "../../domain/question";
import type { QuizFormat } from "../../domain/quiz-format";

/**
 * Deterministic, key-free generator used when Gemini is not configured. It
 * produces a *valid, gradable* quiz so the entire app — generation, taking,
 * scoring — works offline. Content is intentionally generic and references the
 * prompt so the seams are obvious; swap in {@link GeminiQuizGenerator} for real
 * questions by setting an API key.
 */
export class MockQuizGenerator implements QuizGenerator {
  readonly kind = "mock" as const;

  async generate(spec: GenerationSpec): Promise<CreateQuizInput> {
    const topic = spec.prompt.trim().slice(0, 80) || "your topic";
    const formats = spec.formats.length ? spec.formats : (["mcq"] as QuizFormat[]);
    const points = 10;

    const questions: CreateQuestionInput[] = Array.from(
      { length: spec.questionCount },
      (_, i) => {
        const format = formats[i % formats.length];
        return this.makeQuestion(format, topic, i + 1, points);
      },
    );

    return {
      title: spec.title?.trim() || `${topic} — practice set`,
      description: `A ${spec.difficulty} practice quiz on "${topic}". (Sample questions — add a Gemini API key for AI-authored content.)`,
      topic,
      difficulty: spec.difficulty,
      tags: topic
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 4),
      questions,
      source: "ai",
    };
  }

  private makeQuestion(
    format: QuizFormat,
    topic: string,
    n: number,
    points: number,
  ): CreateQuestionInput {
    switch (format) {
      case "mcq":
        return {
          format,
          prompt: `Q${n}. Which statement about ${topic} is most accurate?`,
          options: [
            `A foundational idea behind ${topic}.`,
            `A common misconception about ${topic}.`,
            `An unrelated fact.`,
            `The opposite of how ${topic} works.`,
          ],
          correctOptionIndex: 0,
          explanation: `The first option captures a core principle of ${topic}.`,
          points,
        };
      case "true_false":
        return {
          format,
          prompt: `Q${n}. True or false: ${topic} can be studied systematically.`,
          options: ["True", "False"],
          correctOptionIndex: 0,
          explanation: `Most subjects, including ${topic}, can be approached methodically.`,
          points,
        };
      case "math": {
        const a = n + 2;
        const b = n + 5;
        return {
          format,
          prompt: `Q${n}. In a ${topic} dataset you combine ${a} and ${b}. What is ${a} + ${b}?`,
          correctAnswer: String(a + b),
          explanation: `${a} + ${b} = ${a + b}.`,
          points,
        };
      }
      case "short_answer":
        return {
          format,
          prompt: `Q${n}. In one sentence, define a key term from ${topic}.`,
          correctAnswer: `A concise, accurate definition of a central concept in ${topic}.`,
          rubric: `Full credit for a clear, correct definition of any genuine ${topic} concept.`,
          explanation: `Any accurate one-sentence definition earns credit.`,
          points,
        };
      case "scenario":
        return {
          format,
          prompt: `Q${n}. Scenario: you must apply ${topic} to a real situation of your choice. Describe your approach.`,
          correctAnswer: `A coherent plan that applies ${topic} principles to the chosen situation.`,
          rubric: `Reward relevance to ${topic}, a clear approach, and sound reasoning.`,
          explanation: `Strong answers connect ${topic} concepts to concrete actions.`,
          points,
        };
      case "problem_statement":
      default:
        return {
          format: "problem_statement",
          prompt: `Q${n}. State and outline a solution to an open problem in ${topic}.`,
          correctAnswer: `A well-framed problem in ${topic} with a plausible solution outline.`,
          rubric: `Reward a clearly framed problem and a logical, ${topic}-grounded solution.`,
          explanation: `Good answers frame the problem precisely before solving.`,
          points,
        };
    }
  }
}
