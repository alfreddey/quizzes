"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/button";
import { DifficultyChip, FormatChip, Tag } from "@/components/ui/chip";
import {
  questionCount,
  quizFormats,
  totalPoints,
  type Quiz,
} from "@/modules/quizzing/domain/quiz";

interface QuizCardProps {
  quiz: Quiz;
  onDelete?: (id: string) => void;
  index?: number;
}

export function QuizCard({ quiz, onDelete, index = 0 }: QuizCardProps) {
  const formats = quizFormats(quiz);

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 26, delay: index * 0.04 }}
      whileHover={{ y: -5, rotate: -0.4 }}
      className="flex h-full flex-col rounded-pebble border border-ink/10 bg-cream/85 p-6 shadow-paper transition-shadow hover:shadow-paper-lg"
    >
      <Link href={`/quizzes/${quiz.id}`} className="block flex-1">
        <div className="flex items-center justify-between gap-2">
          <DifficultyChip difficulty={quiz.difficulty} />
          <span className="text-xs uppercase tracking-wide text-ink-faint">
            {quiz.source === "ai" ? "✦ AI-made" : "✎ hand-made"}
          </span>
        </div>

        <h3 className="mt-3 font-display text-xl font-bold leading-tight text-ink">
          {quiz.title}
        </h3>
        {quiz.description && (
          <p className="mt-2 line-clamp-2 text-sm text-ink-soft">{quiz.description}</p>
        )}

        <div className="mt-4 flex flex-wrap gap-1.5">
          {formats.slice(0, 4).map((f) => (
            <FormatChip key={f} format={f} />
          ))}
          {formats.length > 4 && (
            <span className="text-xs text-ink-faint">+{formats.length - 4}</span>
          )}
        </div>

        <div className="mt-4 flex items-center gap-4 text-sm text-ink-soft">
          <span>
            <strong className="text-ink">{questionCount(quiz)}</strong> questions
          </span>
          <span>
            <strong className="text-ink">{totalPoints(quiz)}</strong> pts
          </span>
        </div>

        {quiz.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {quiz.tags.slice(0, 4).map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
        )}
      </Link>

      <div className="mt-5 flex items-center gap-2 border-t border-ink/10 pt-4">
        <Link href={`/quizzes/${quiz.id}/play`} className={buttonClasses("clay", "sm")}>
          Take quiz
        </Link>
        <Link
          href={`/quizzes/${quiz.id}/edit`}
          className={buttonClasses("ghost", "sm")}
        >
          Edit
        </Link>
        {onDelete && (
          <button
            type="button"
            onClick={() => {
              if (confirm(`Delete “${quiz.title}”? This cannot be undone.`)) {
                onDelete(quiz.id);
              }
            }}
            className={cn(
              buttonClasses("ghost", "sm"),
              "ml-auto text-ink-soft hover:text-clay",
            )}
          >
            Delete
          </button>
        )}
      </div>
    </motion.article>
  );
}
