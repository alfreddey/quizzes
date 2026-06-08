"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/cn";
import { Button, buttonClasses } from "@/components/ui/button";
import { ProgressBar, ScoreRing } from "@/components/ui/progress";
import { ThinkingDots } from "@/components/ui/spinner";
import { FormatChip } from "@/components/ui/chip";
import { Sparkle } from "@/components/illustrations";
import { TextArea, TextInput } from "@/components/ui/field";
import type { Quiz } from "@/modules/quizzing/domain/quiz";
import type { Question } from "@/modules/quizzing/domain/question";
import { FORMAT_META, isObjective } from "@/modules/quizzing/domain/quiz-format";
import {
  scoreBand,
  type AnswerInput,
  type Attempt,
  type QuestionResult,
} from "@/modules/quizzing/domain/attempt";
import { nowIso } from "@/modules/quizzing/domain/ids";
import {
  collectAiItems,
  composeAttempt,
} from "@/modules/quizzing/features/grade-attempt/compose-attempt";
import { requestGrading } from "@/modules/quizzing/features/grade-attempt/client";

type Phase = "taking" | "grading" | "done";

export function QuizPlayer({ quiz }: { quiz: Quiz }) {
  const [answers, setAnswers] = useState<Record<string, AnswerInput>>({});
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("taking");
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [startedAt] = useState(() => nowIso());

  const total = quiz.questions.length;
  const question = quiz.questions[index];

  const answeredCount = useMemo(
    () =>
      quiz.questions.filter((q) => {
        const a = answers[q.id];
        return a && (a.selectedOptionIndex != null || (a.text ?? "").trim().length > 0);
      }).length,
    [answers, quiz.questions],
  );

  function setAnswer(qid: string, patch: Partial<AnswerInput>) {
    setAnswers((a) => ({ ...a, [qid]: { ...a[qid], ...patch, questionId: qid } }));
  }

  async function submit() {
    setError(null);
    setPhase("grading");
    try {
      const map = new Map(Object.entries(answers));
      const grades = await requestGrading(collectAiItems(quiz, map));
      const result = composeAttempt(quiz, map, grades, startedAt);
      setAttempt(result);
      setPhase("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Grading failed. Try again.");
      setPhase("taking");
    }
  }

  function retake() {
    setAnswers({});
    setIndex(0);
    setAttempt(null);
    setError(null);
    setPhase("taking");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (phase === "grading") {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-32 text-center">
        <span className="text-clay">
          <ThinkingDots />
        </span>
        <p className="mt-6 font-display text-2xl font-bold">Grading your answers…</p>
        <p className="mt-1 text-ink-soft">
          Objective questions are scored instantly; written answers are read closely.
        </p>
      </div>
    );
  }

  if (phase === "done" && attempt) {
    return <ScoreScreen quiz={quiz} attempt={attempt} onRetake={retake} />;
  }

  const isLast = index === total - 1;

  return (
    <div className="mx-auto max-w-2xl px-5 py-10 md:py-14">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href={`/quizzes/${quiz.id}`}
          className="text-sm font-medium text-ink-soft hover:text-ink"
        >
          ← Leave
        </Link>
        <span className="text-sm text-ink-soft">
          {answeredCount}/{total} answered
        </span>
      </div>

      <div className="mb-2 flex items-baseline justify-between">
        <h1 className="font-display text-lg font-bold text-ink-soft">{quiz.title}</h1>
        <span className="font-display text-sm text-ink-faint">
          {index + 1} / {total}
        </span>
      </div>
      <ProgressBar value={((index + 1) / total) * 100} className="mb-8" />

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ type: "spring", stiffness: 260, damping: 28 }}
        >
          <QuestionView
            question={question}
            answer={answers[question.id]}
            onAnswer={(patch) => setAnswer(question.id, patch)}
          />
        </motion.div>
      </AnimatePresence>

      {error && (
        <p className="mt-6 rounded-2xl border border-clay/40 bg-clay-soft/30 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}

      <div className="mt-8 flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
        >
          ← Back
        </Button>

        {isLast ? (
          <Button variant="clay" size="lg" type="button" onClick={submit}>
            Submit & score →
          </Button>
        ) : (
          <Button
            variant="solid"
            type="button"
            onClick={() => setIndex((i) => Math.min(total - 1, i + 1))}
          >
            Next →
          </Button>
        )}
      </div>
    </div>
  );
}

function QuestionView({
  question,
  answer,
  onAnswer,
}: {
  question: Question;
  answer: AnswerInput | undefined;
  onAnswer: (patch: Partial<AnswerInput>) => void;
}) {
  const meta = FORMAT_META[question.format];

  return (
    <div className="rounded-pebble border border-ink/10 bg-cream/85 p-7 shadow-paper md:p-8">
      <FormatChip format={question.format} />
      <p className="mt-4 font-display text-2xl font-bold leading-snug text-ink">
        {question.prompt}
      </p>

      <div className="mt-6">
        {meta.hasOptions && question.options ? (
          <div className="space-y-3">
            {question.options.map((opt, i) => {
              const selected = answer?.selectedOptionIndex === i;
              return (
                <motion.button
                  key={i}
                  type="button"
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onAnswer({ selectedOptionIndex: i })}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-colors",
                    selected
                      ? "border-moss bg-moss-soft/40"
                      : "border-ink/12 bg-cream/60 hover:border-ink/30",
                  )}
                >
                  <span
                    className={cn(
                      "grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-bold",
                      selected
                        ? "border-moss bg-moss text-cream"
                        : "border-ink/30 text-ink-faint",
                    )}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-ink">{opt}</span>
                </motion.button>
              );
            })}
          </div>
        ) : isObjective(question.format) ? (
          <TextInput
            value={answer?.text ?? ""}
            onChange={(e) => onAnswer({ text: e.target.value })}
            placeholder="Type your answer…"
            autoComplete="off"
          />
        ) : (
          <TextArea
            value={answer?.text ?? ""}
            onChange={(e) => onAnswer({ text: e.target.value })}
            placeholder="Write your answer — be specific."
            className="min-h-32"
          />
        )}
      </div>
    </div>
  );
}

function ScoreScreen({
  quiz,
  attempt,
  onRetake,
}: {
  quiz: Quiz;
  attempt: Attempt;
  onRetake: () => void;
}) {
  const band = scoreBand(attempt.score.percentage);
  const celebrate = attempt.score.percentage >= 75;

  return (
    <div className="mx-auto max-w-2xl px-5 py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        className="relative grid place-items-center rounded-pebble border border-ink/10 bg-cream/85 p-8 text-center shadow-paper md:p-10"
      >
        {celebrate && <Celebration />}
        <ScoreRing percentage={attempt.score.percentage} label={band.label} />
        <h1 className="mt-4 font-display text-3xl font-bold">{band.label}</h1>
        <p className="mt-1 text-ink-soft">{band.note}</p>
        <div className="mt-5 flex gap-6 text-sm text-ink-soft">
          <span>
            <strong className="font-display text-xl text-ink">
              {attempt.score.earned}
            </strong>
            /{attempt.score.max} pts
          </span>
          <span>
            <strong className="font-display text-xl text-ink">
              {attempt.score.correctCount}
            </strong>
            /{attempt.score.total} correct
          </span>
        </div>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button variant="clay" type="button" onClick={onRetake}>
            ↻ Retake
          </Button>
          <Link href={`/quizzes/${quiz.id}`} className={buttonClasses("outline", "md")}>
            Quiz overview
          </Link>
          <Link href="/quizzes" className={buttonClasses("ghost", "md")}>
            Library
          </Link>
        </div>
      </motion.div>

      <h2 className="mt-12 font-display text-2xl font-bold">Review</h2>
      <ol className="mt-4 space-y-4">
        {quiz.questions.map((q, i) => {
          const result = attempt.results.find((r) => r.questionId === q.id)!;
          return <ReviewItem key={q.id} index={i} question={q} result={result} />;
        })}
      </ol>
    </div>
  );
}

function ReviewItem({
  index,
  question,
  result,
}: {
  index: number;
  question: Question;
  result: QuestionResult;
}) {
  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay: index * 0.03 }}
      className={cn(
        "rounded-pebble border-2 bg-cream/80 p-5",
        result.correct ? "border-moss/40" : "border-clay/40",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <FormatChip format={question.format} />
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
              result.correct
                ? "bg-moss-soft/50 text-ink"
                : "bg-clay-soft/50 text-ink",
            )}
          >
            {result.correct ? "✓ correct" : "✕ review"}
          </span>
        </div>
        <span className="font-display text-sm font-bold text-ink-soft">
          {result.awardedPoints}/{result.maxPoints}
        </span>
      </div>

      <p className="mt-3 font-medium text-ink">{question.prompt}</p>

      <div className="mt-3 space-y-1.5 text-sm">
        <p className="text-ink-soft">
          <span className="font-medium text-ink">Your answer:</span>{" "}
          {result.given ? result.given : <em className="text-ink-faint">blank</em>}
        </p>
        {!result.correct && result.expected && (
          <p className="text-ink-soft">
            <span className="font-medium text-ink">
              {isObjective(question.format) ? "Correct answer:" : "Model answer:"}
            </span>{" "}
            {result.expected}
          </p>
        )}
        {result.feedback && (
          <p className="rounded-xl bg-ink/5 px-3 py-2 text-ink-soft">{result.feedback}</p>
        )}
      </div>
    </motion.li>
  );
}

/** A small burst of sparkles for a strong score. */
function Celebration() {
  const sparks = [
    { x: -120, y: -40, d: 0 },
    { x: 120, y: -30, d: 0.1 },
    { x: -80, y: 60, d: 0.2 },
    { x: 90, y: 70, d: 0.15 },
    { x: 0, y: -90, d: 0.05 },
  ];
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center">
      {sparks.map((s, i) => (
        <motion.span
          key={i}
          className="absolute text-ochre"
          initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0.6], x: s.x, y: s.y }}
          transition={{ duration: 1.4, delay: 0.3 + s.d, ease: "easeOut" }}
        >
          <Sparkle className="h-7 w-7" />
        </motion.span>
      ))}
    </div>
  );
}
