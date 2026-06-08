/**
 * Domain-level error. Thrown when an invariant of the Quizzing domain is
 * violated. Application/infrastructure layers translate these into transport
 * errors (e.g. HTTP 422) — the domain itself stays transport-agnostic.
 */
export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DomainError";
  }
}

export function invariant(condition: unknown, message: string): asserts condition {
  if (!condition) throw new DomainError(message);
}
