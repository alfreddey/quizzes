"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { buttonClasses } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { QuizEditor } from "@/components/quiz/quiz-editor";
import { useQuiz } from "@/modules/quizzing/features/manage-quizzes/use-quiz";
import { quizRepository } from "@/modules/quizzing/infrastructure/local-storage-quiz-repository";
import { updateQuiz, type CreateQuizInput } from "@/modules/quizzing/domain/quiz";

export default function EditQuizPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { quiz, state } = useQuiz(id);

  if (state === "loading") {
    return (
      <div className="flex items-center justify-center gap-3 py-32 text-ink-soft">
        <Spinner /> Loading…
      </div>
    );
  }

  if (state === "missing" || !quiz) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="font-display text-3xl font-bold">Quiz not found</h1>
        <Link href="/quizzes" className={`${buttonClasses("clay", "md")} mt-6`}>
          Back to the library
        </Link>
      </div>
    );
  }

  async function handleSubmit(input: CreateQuizInput) {
    const next = updateQuiz(quiz!, {
      title: input.title,
      description: input.description,
      topic: input.topic,
      difficulty: input.difficulty,
      tags: input.tags,
      questions: input.questions,
    });
    await quizRepository.save(next);
    router.push(`/quizzes/${next.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-14">
      <Link
        href={`/quizzes/${quiz.id}`}
        className="text-sm font-medium text-ink-soft hover:text-ink"
      >
        ← Back to quiz
      </Link>
      <h1 className="mt-4 mb-8 font-display text-4xl font-bold tracking-tight">
        Edit quiz
      </h1>
      <QuizEditor initial={quiz} submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  );
}
