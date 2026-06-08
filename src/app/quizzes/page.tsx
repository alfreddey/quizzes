"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { buttonClasses } from "@/components/ui/button";
import { QuizCard } from "@/components/quiz/quiz-card";
import { Spinner } from "@/components/ui/spinner";
import { EmptyBowl } from "@/components/illustrations";
import { cn } from "@/lib/cn";
import { useQuizzes } from "@/modules/quizzing/features/manage-quizzes/use-quizzes";
import { seedStarterQuizzes } from "@/modules/quizzing/features/manage-quizzes/seed";
import {
  EMPTY_FILTER,
  filterQuizzes,
  isFilterActive,
  type QuizFilter,
} from "@/modules/quizzing/features/manage-quizzes/search";
import { DIFFICULTIES, DIFFICULTY_META } from "@/modules/quizzing/domain/difficulty";
import { FORMAT_META, QUIZ_FORMATS } from "@/modules/quizzing/domain/quiz-format";

const selectClass =
  "rounded-full border-2 border-ink/12 bg-cream/80 px-4 py-2 text-sm text-ink focus:border-clay focus:outline-none";

export default function LibraryPage() {
  const { quizzes, loading, remove, save } = useQuizzes();
  const [filter, setFilter] = useState<QuizFilter>(EMPTY_FILTER);
  const [seeding, setSeeding] = useState(false);

  const results = useMemo(() => filterQuizzes(quizzes, filter), [quizzes, filter]);

  async function handleSeed() {
    setSeeding(true);
    try {
      await seedStarterQuizzes(save);
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
            The library
          </h1>
          <p className="mt-2 text-lg text-ink-soft">
            {quizzes.length} quiz{quizzes.length === 1 ? "" : "zes"} on the shelf.
          </p>
        </div>
        <Link href="/create" className={buttonClasses("clay", "md")}>
          + New quiz
        </Link>
      </div>

      {/* Search + filters */}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-faint">
            ⌕
          </span>
          <input
            value={filter.query}
            onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
            placeholder="Search titles, topics, tags…"
            className="w-full rounded-full border-2 border-ink/12 bg-cream/80 py-2.5 pl-10 pr-4 text-ink placeholder:text-ink-faint focus:border-clay focus:outline-none"
          />
        </div>

        <select
          value={filter.difficulty}
          onChange={(e) =>
            setFilter((f) => ({ ...f, difficulty: e.target.value as QuizFilter["difficulty"] }))
          }
          className={selectClass}
        >
          <option value="all">All levels</option>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {DIFFICULTY_META[d].label}
            </option>
          ))}
        </select>

        <select
          value={filter.format}
          onChange={(e) =>
            setFilter((f) => ({ ...f, format: e.target.value as QuizFilter["format"] }))
          }
          className={selectClass}
        >
          <option value="all">All formats</option>
          {QUIZ_FORMATS.map((f) => (
            <option key={f} value={f}>
              {FORMAT_META[f].label}
            </option>
          ))}
        </select>

        <select
          value={filter.source}
          onChange={(e) =>
            setFilter((f) => ({ ...f, source: e.target.value as QuizFilter["source"] }))
          }
          className={selectClass}
        >
          <option value="all">Any origin</option>
          <option value="ai">AI-made</option>
          <option value="manual">Hand-made</option>
        </select>

        {isFilterActive(filter) && (
          <button
            type="button"
            onClick={() => setFilter(EMPTY_FILTER)}
            className="text-sm font-medium text-clay hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Body */}
      {loading ? (
        <div className="mt-16 flex items-center justify-center gap-3 text-ink-soft">
          <Spinner /> Loading…
        </div>
      ) : quizzes.length === 0 ? (
        <EmptyState onSeed={handleSeed} seeding={seeding} />
      ) : results.length === 0 ? (
        <div className="mt-16 text-center text-ink-soft">
          <p className="font-display text-xl text-ink">No matches</p>
          <p className="mt-1">Try a different search or clear the filters.</p>
        </div>
      ) : (
        <motion.div layout className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((quiz, i) => (
            <QuizCard key={quiz.id} quiz={quiz} index={i} onDelete={remove} />
          ))}
        </motion.div>
      )}
    </div>
  );
}

function EmptyState({
  onSeed,
  seeding,
}: {
  onSeed: () => void;
  seeding: boolean;
}) {
  return (
    <div className="mt-12 grid place-items-center rounded-pebble border border-dashed border-ink/20 bg-cream/50 px-6 py-20 text-center">
      <EmptyBowl className="h-28 w-36 text-ink/40" />
      <h3 className="mt-4 font-display text-2xl font-bold">Nothing here yet</h3>
      <p className="mt-1 max-w-sm text-ink-soft">
        Generate a quiz from a prompt, or load a few starters to explore.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link href="/create" className={buttonClasses("clay", "md")}>
          Generate a quiz
        </Link>
        <button
          onClick={onSeed}
          disabled={seeding}
          className={cn(buttonClasses("outline", "md"))}
        >
          {seeding ? <Spinner /> : "✦"} Summon a starter pack
        </button>
      </div>
    </div>
  );
}
