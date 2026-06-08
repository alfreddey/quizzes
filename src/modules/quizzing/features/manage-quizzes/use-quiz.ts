"use client";

import { useCallback, useEffect, useState } from "react";
import {
  QUIZ_CHANGED_EVENT,
  quizRepository,
} from "../../infrastructure/local-storage-quiz-repository";
import type { Quiz } from "../../domain/quiz";

type LoadState = "loading" | "found" | "missing";

/** Loads and tracks a single quiz by id from the repository. */
export function useQuiz(id: string | undefined) {
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [state, setState] = useState<LoadState>("loading");

  const refresh = useCallback(async () => {
    if (!id) {
      setState("missing");
      return;
    }
    const found = await quizRepository.getById(id);
    setQuiz(found);
    setState(found ? "found" : "missing");
  }, [id]);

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

  const save = useCallback(async (next: Quiz) => {
    await quizRepository.save(next);
    setQuiz(next);
  }, []);

  return { quiz, state, save, refresh };
}
