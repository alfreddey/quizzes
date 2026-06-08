import type { GenerationSpec } from "../../application/ports";
import type { CreateQuizInput } from "../../domain/quiz";

export interface GenerationResponse {
  quiz: CreateQuizInput;
  provider: "gemini" | "mock";
}

/** Client transport for the generate-quiz slice. */
export async function requestQuizGeneration(
  spec: GenerationSpec,
): Promise<GenerationResponse> {
  const res = await fetch("/api/generate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(spec),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error ?? "Could not generate that quiz. Try again.");
  }
  return data as GenerationResponse;
}
