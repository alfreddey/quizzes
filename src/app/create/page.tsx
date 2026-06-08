"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { GenerateForm } from "@/components/quiz/generate-form";
import { QuizEditor } from "@/components/quiz/quiz-editor";
import { quizRepository } from "@/modules/quizzing/infrastructure/local-storage-quiz-repository";
import { createQuiz, type CreateQuizInput } from "@/modules/quizzing/domain/quiz";

type Tab = "ai" | "manual";

const TABS: { id: Tab; label: string; blurb: string }[] = [
  { id: "ai", label: "✦ Generate with AI", blurb: "Describe a topic, get a quiz" },
  { id: "manual", label: "✎ Build by hand", blurb: "Write every question yourself" },
];

export default function CreatePage() {
  const [tab, setTab] = useState<Tab>("ai");
  const router = useRouter();

  async function handleManualSubmit(input: CreateQuizInput) {
    const quiz = createQuiz(input);
    await quizRepository.save(quiz);
    router.push(`/quizzes/${quiz.id}?fresh=1`);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12 md:py-16">
      <h1 className="font-display text-4xl font-bold tracking-tight md:text-5xl">
        Make a quiz
      </h1>
      <p className="mt-2 text-lg text-ink-soft">
        Conjure one from a prompt, or shape every question by hand.
      </p>

      <div className="mt-8 mb-8 inline-flex rounded-full border border-ink/10 bg-cream/70 p-1">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "relative rounded-full px-5 py-2 text-sm font-medium transition-colors",
                active ? "text-cream" : "text-ink-soft hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId="create-tab"
                  className="absolute inset-0 -z-10 rounded-full bg-ink"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "ai" ? (
        <GenerateForm />
      ) : (
        <QuizEditor submitLabel="Create quiz" onSubmit={handleManualSubmit} />
      )}
    </div>
  );
}
