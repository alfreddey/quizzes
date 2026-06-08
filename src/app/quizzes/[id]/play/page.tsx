"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { buttonClasses } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { QuizPlayer } from "@/components/quiz/quiz-player";
import { useQuiz } from "@/modules/quizzing/features/manage-quizzes/use-quiz";

export default function PlayQuizPage() {
  const { id } = useParams<{ id: string }>();
  const { quiz, state } = useQuiz(id);

  if (state === "loading") {
    return (
      <div className="flex items-center justify-center gap-3 py-32 text-ink-soft">
        <Spinner /> Loading quiz…
      </div>
    );
  }

  if (state === "missing" || !quiz) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="font-display text-3xl font-bold">Quiz not found</h1>
        <p className="mt-2 text-ink-soft">
          Quizzes are stored locally on this device.
        </p>
        <Link href="/quizzes" className={`${buttonClasses("clay", "md")} mt-6`}>
          Back to the library
        </Link>
      </div>
    );
  }

  return <QuizPlayer quiz={quiz} />;
}
