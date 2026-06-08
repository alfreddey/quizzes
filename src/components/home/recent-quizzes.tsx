"use client";

import Link from "next/link";
import { useState } from "react";
import { buttonClasses } from "@/components/ui/button";
import { QuizCard } from "@/components/quiz/quiz-card";
import { EmptyBowl } from "@/components/illustrations";
import { Spinner } from "@/components/ui/spinner";
import { useQuizzes } from "@/modules/quizzing/features/manage-quizzes/use-quizzes";
import { seedStarterQuizzes } from "@/modules/quizzing/features/manage-quizzes/seed";

export function RecentQuizzes() {
  const { quizzes, loading, save } = useQuizzes();
  const [seeding, setSeeding] = useState(false);

  const recent = quizzes.slice(0, 3);

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedStarterQuizzes(save);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-5 py-20">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-bold">Fresh from the kiln</h2>
          <p className="mt-1 text-ink-soft">Your most recent quizzes.</p>
        </div>
        {quizzes.length > 0 && (
          <Link href="/quizzes" className={buttonClasses("ghost", "sm")}>
            See all {quizzes.length} →
          </Link>
        )}
      </div>

      {loading ? (
        <div className="mt-10 flex items-center gap-3 text-ink-soft">
          <Spinner /> Loading your library…
        </div>
      ) : recent.length === 0 ? (
        <div className="mt-8 grid place-items-center rounded-pebble border border-dashed border-ink/20 bg-cream/50 px-6 py-16 text-center">
          <EmptyBowl className="h-28 w-36 text-ink/40" />
          <h3 className="mt-4 font-display text-xl font-bold">
            Your shelf is empty
          </h3>
          <p className="mt-1 max-w-sm text-ink-soft">
            Generate a quiz from a prompt, or drop in a few starter quizzes to
            poke around.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link href="/create" className={buttonClasses("clay", "md")}>
              Generate your first
            </Link>
            <button
              onClick={handleSeed}
              disabled={seeding}
              className={buttonClasses("outline", "md")}
            >
              {seeding ? <Spinner /> : "✦"} Summon a starter pack
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recent.map((quiz, i) => (
            <QuizCard key={quiz.id} quiz={quiz} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
