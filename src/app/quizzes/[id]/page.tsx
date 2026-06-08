"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { buttonClasses } from "@/components/ui/button";
import { DifficultyChip, FormatChip, Tag } from "@/components/ui/chip";
import { Spinner } from "@/components/ui/spinner";
import { Sparkle } from "@/components/illustrations";
import { useQuiz } from "@/modules/quizzing/features/manage-quizzes/use-quiz";
import { quizRepository } from "@/modules/quizzing/infrastructure/local-storage-quiz-repository";
import { FORMAT_META } from "@/modules/quizzing/domain/quiz-format";
import {
  questionCount,
  quizFormats,
  totalPoints,
} from "@/modules/quizzing/domain/quiz";

export default function QuizDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const search = useSearchParams();
  const { quiz, state } = useQuiz(id);
  const fresh = search.get("fresh") === "1";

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
          It may have been deleted, or it lives in another browser — quizzes are
          stored locally on this device.
        </p>
        <Link href="/quizzes" className={`${buttonClasses("clay", "md")} mt-6`}>
          Back to the library
        </Link>
      </div>
    );
  }

  async function handleDelete() {
    if (!quiz) return;
    if (confirm(`Delete “${quiz.title}”?`)) {
      await quizRepository.remove(quiz.id);
      router.push("/quizzes");
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-10 md:py-14">
      <Link
        href="/quizzes"
        className="text-sm font-medium text-ink-soft hover:text-ink"
      >
        ← Library
      </Link>

      {fresh && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 inline-flex items-center gap-2 rounded-full border border-moss/40 bg-moss-soft/40 px-3 py-1 text-sm text-ink"
        >
          <Sparkle className="h-4 w-4 text-ochre" /> Fresh out of the kiln!
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 220, damping: 26 }}
        className="mt-5 rounded-pebble border border-ink/10 bg-cream/85 p-7 shadow-paper md:p-9"
      >
        <div className="flex flex-wrap items-center gap-2">
          <DifficultyChip difficulty={quiz.difficulty} />
          <span className="text-xs uppercase tracking-wide text-ink-faint">
            {quiz.source === "ai" ? "✦ AI-made" : "✎ hand-made"}
          </span>
        </div>

        <h1 className="mt-3 font-display text-4xl font-bold leading-tight tracking-tight">
          {quiz.title}
        </h1>
        {quiz.description && (
          <p className="mt-3 text-lg text-ink-soft">{quiz.description}</p>
        )}

        <div className="mt-5 flex flex-wrap gap-2">
          {quizFormats(quiz).map((f) => (
            <FormatChip key={f} format={f} />
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-6 border-t border-ink/10 pt-5 text-sm text-ink-soft">
          <Stat value={questionCount(quiz)} label="questions" />
          <Stat value={totalPoints(quiz)} label="points" />
          <Stat value={quizFormats(quiz).length} label="formats" />
        </div>

        {quiz.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {quiz.tags.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href={`/quizzes/${quiz.id}/play`}
            className={buttonClasses("clay", "lg")}
          >
            Take this quiz →
          </Link>
          <Link
            href={`/quizzes/${quiz.id}/edit`}
            className={buttonClasses("outline", "md")}
          >
            Edit
          </Link>
          <button
            type="button"
            onClick={handleDelete}
            className={`${buttonClasses("ghost", "md")} ml-auto text-ink-soft hover:text-clay`}
          >
            Delete
          </button>
        </div>
      </motion.div>

      {/* What's inside */}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">What&apos;s inside</h2>
        <ol className="mt-4 space-y-3">
          {quiz.questions.map((q, i) => (
            <motion.li
              key={q.id}
              initial={{ opacity: 0, x: -10 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-cream/70 p-4"
            >
              <span className="font-display text-lg font-bold text-ink-faint">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="flex-1">
                <FormatChip format={q.format} />
                <p className="mt-2 text-ink">{q.prompt}</p>
              </div>
            </motion.li>
          ))}
        </ol>
        <p className="mt-4 text-center text-sm text-ink-faint">
          Answers stay hidden until you take the quiz · {FORMAT_META[quiz.questions[0].format].label} and more
        </p>
      </section>
    </div>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <span>
      <strong className="font-display text-2xl font-bold text-ink">{value}</strong>{" "}
      {label}
    </span>
  );
}
