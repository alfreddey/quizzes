import type { GenerationSpec, QuizGenerator } from "../../application/ports";
import { DomainError } from "../../domain/errors";
import { createQuiz, type CreateQuizInput } from "../../domain/quiz";

/**
 * generate-quiz use case. Delegates authoring to the injected generator, then
 * validates the result by running it through the domain factory — so a quiz
 * that the model botched fails here, server-side, instead of corrupting the
 * client store. Returns the validated, persistable input (identity + storage
 * are the client's responsibility, since persistence is localStorage).
 */
export async function generateQuiz(
  spec: GenerationSpec,
  generator: QuizGenerator,
): Promise<CreateQuizInput> {
  const input = await generator.generate(spec);

  if (!input.questions || input.questions.length === 0) {
    throw new DomainError("The generator returned no questions. Try a clearer prompt.");
  }

  // Round-trip through the aggregate factory to enforce all domain invariants.
  // Throws DomainError on anything malformed; we discard the built quiz and
  // hand back the validated input for the client to construct + persist.
  createQuiz(input);

  return input;
}
