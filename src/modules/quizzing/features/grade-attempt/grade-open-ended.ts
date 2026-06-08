import type { AnswerGrader, GradedItem, GradingItem } from "../../application/ports";

/**
 * grade-attempt (server side). Grades only the open-ended items — objective
 * formats are scored deterministically on the client by the domain. Kept as a
 * seam so the route stays thin and the grader is injectable.
 */
export async function gradeOpenEnded(
  items: GradingItem[],
  grader: AnswerGrader,
): Promise<GradedItem[]> {
  return grader.grade(items);
}
