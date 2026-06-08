import type { QuizRepository } from "../application/ports";
import type { Quiz } from "../domain/quiz";

const STORAGE_KEY = "quizzez:quizzes:v1";

/**
 * localStorage-backed implementation of {@link QuizRepository}. All reads/writes
 * are guarded for SSR (no `window`), and the whole collection is (de)serialised
 * as one JSON document keyed by {@link STORAGE_KEY}. A change event is emitted
 * so multiple tabs / hooks can stay in sync.
 */
export class LocalStorageQuizRepository implements QuizRepository {
  private get store(): Storage | null {
    return typeof window === "undefined" ? null : window.localStorage;
  }

  private readAll(): Quiz[] {
    const store = this.store;
    if (!store) return [];
    try {
      const raw = store.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Quiz[]) : [];
    } catch {
      return [];
    }
  }

  private writeAll(quizzes: Quiz[]): void {
    const store = this.store;
    if (!store) return;
    store.setItem(STORAGE_KEY, JSON.stringify(quizzes));
    // Notify same-tab listeners (the native `storage` event only fires cross-tab).
    window.dispatchEvent(new CustomEvent("quizzez:changed"));
  }

  async list(): Promise<Quiz[]> {
    return this.readAll().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  async getById(id: string): Promise<Quiz | null> {
    return this.readAll().find((q) => q.id === id) ?? null;
  }

  async save(quiz: Quiz): Promise<void> {
    const all = this.readAll();
    const idx = all.findIndex((q) => q.id === quiz.id);
    if (idx >= 0) all[idx] = quiz;
    else all.push(quiz);
    this.writeAll(all);
  }

  async remove(id: string): Promise<void> {
    this.writeAll(this.readAll().filter((q) => q.id !== id));
  }
}

export const quizRepository = new LocalStorageQuizRepository();
export const QUIZ_CHANGED_EVENT = "quizzez:changed";
