import { isGeminiConfigured } from "@/modules/quizzing/infrastructure/ai";

export const runtime = "nodejs";

/** Lets the client show whether real AI is wired up vs. sample mode. */
export async function GET() {
  return Response.json({ provider: isGeminiConfigured() ? "gemini" : "mock" });
}
