import { createGoogleGenerativeAI } from "@ai-sdk/google";

/**
 * Central place that decides whether the real Gemini model is wired up. The
 * provider accepts either canonical env var name so users can set whichever
 * they already have. When neither is present, callers fall back to the mock
 * adapters and the app stays fully functional offline.
 */
export const GEMINI_MODEL_ID = "gemini-2.5-flash";

export function geminiApiKey(): string | undefined {
  return (
    process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    undefined
  );
}

export function isGeminiConfigured(): boolean {
  return Boolean(geminiApiKey());
}

export function geminiModel() {
  const provider = createGoogleGenerativeAI({ apiKey: geminiApiKey() });
  return provider(GEMINI_MODEL_ID);
}
