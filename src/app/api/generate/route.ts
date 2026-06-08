import { parseGenerationSpec } from "@/modules/quizzing/features/generate-quiz/request";
import { generateQuiz } from "@/modules/quizzing/features/generate-quiz/generate-quiz";
import { resolveQuizGenerator } from "@/modules/quizzing/infrastructure/ai";
import { toErrorResponse } from "@/lib/api-error";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const spec = parseGenerationSpec(await req.json());
    const generator = resolveQuizGenerator();
    const quiz = await generateQuiz(spec, generator);
    return Response.json({ quiz, provider: generator.kind });
  } catch (err) {
    return toErrorResponse(err);
  }
}
