"use client";

import { useCallback, useEffect, useState } from "react";
import {
  QUIZ_CHANGED_EVENT,
  quizRepository,
} from "../../infrastructure/local-storage-quiz-repository";
import type { Quiz } from "../../domain/quiz";

/**
 * Reactive view over the localStorage-backed repository. Re-reads whenever the
 * store changes — in this tab (custom event) or another (native `storage`).
 */
export function useQuizzes() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const all = await quizRepository.list();
    setQuizzes(all);
    setLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
    const onChange = () => void refresh();
    window.addEventListener(QUIZ_CHANGED_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(QUIZ_CHANGED_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, [refresh]);

  const remove = useCallback(async (id: string) => {
    await quizRepository.remove(id);
  }, []);

  const save = useCallback(async (quiz: Quiz) => {
    await quizRepository.save(quiz);
  }, []);

  return { quizzes, loading, refresh, remove, save };
}
