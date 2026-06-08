/**
 * Identity generation for domain entities. Uses the platform crypto UUID,
 * which is available both in the browser and in the Node server runtime, so
 * the domain kernel stays isomorphic.
 */
export function newId(prefix?: string): string {
  const uuid =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : // Fallback for exotic runtimes lacking crypto.randomUUID.
        Array.from({ length: 16 }, () =>
          Math.floor(Math.random() * 256)
            .toString(16)
            .padStart(2, "0"),
        ).join("");
  return prefix ? `${prefix}_${uuid}` : uuid;
}

export function nowIso(): string {
  return new Date().toISOString();
}
