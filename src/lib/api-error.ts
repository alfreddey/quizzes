import { ZodError } from "zod";
import { DomainError } from "@/modules/quizzing/domain";

/** Maps thrown errors to JSON responses with sensible status codes. */
export function toErrorResponse(err: unknown): Response {
  if (err instanceof ZodError) {
    const message =
      err.issues.map((i) => i.message).filter(Boolean).join(" ") ||
      "That request was not valid.";
    return Response.json({ error: message }, { status: 422 });
  }
  if (err instanceof DomainError) {
    return Response.json({ error: err.message }, { status: 422 });
  }
  console.error("[quizzez] unexpected error:", err);
  return Response.json(
    { error: "Something went wrong on our end. Please try again." },
    { status: 500 },
  );
}
