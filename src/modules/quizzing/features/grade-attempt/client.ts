import type { GradedItem, GradingItem } from "../../application/ports";

/** Client transport for the grade-attempt slice (open-ended items only). */
export async function requestGrading(items: GradingItem[]): Promise<GradedItem[]> {
  if (items.length === 0) return [];

  const res = await fetch("/api/grade", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ items }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error ?? "Grading failed. Try submitting again.");
  }
  return (data.grades ?? []) as GradedItem[];
}
