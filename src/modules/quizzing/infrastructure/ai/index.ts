import type { AnswerGrader, QuizGenerator } from "../../application/ports";
import { isGeminiConfigured } from "./model";
import { GeminiQuizGenerator } from "./gemini-quiz-generator";
import { GeminiAnswerGrader } from "./gemini-answer-grader";
import { MockQuizGenerator } from "./mock-quiz-generator";
import { MockAnswerGrader } from "./mock-answer-grader";

/**
 * Composition root for AI adapters. Picks the real Gemini implementation when a
 * key is configured, otherwise the deterministic mocks. Server-only (reads
 * process.env) — invoked from route handlers.
 */
export function resolveQuizGenerator(): QuizGenerator {
  return isGeminiConfigured() ? new GeminiQuizGenerator() : new MockQuizGenerator();
}

export function resolveAnswerGrader(): AnswerGrader {
  return isGeminiConfigured() ? new GeminiAnswerGrader() : new MockAnswerGrader();
}

export { isGeminiConfigured } from "./model";
