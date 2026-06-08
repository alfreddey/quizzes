import { parseGradingItems } from "@/modules/quizzing/features/grade-attempt/request";
import { gradeOpenEnded } from "@/modules/quizzing/features/grade-attempt/grade-open-ended";
import { resolveAnswerGrader } from "@/modules/quizzing/infrastructure/ai";
import { toErrorResponse } from "@/lib/api-error";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const items = parseGradingItems(await req.json());
    const grader = resolveAnswerGrader();
    const grades = await gradeOpenEnded(items, grader);
    return Response.json({ grades, provider: grader.kind });
  } catch (err) {
    return toErrorResponse(err);
  }
}
