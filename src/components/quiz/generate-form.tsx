"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Field, TextArea, TextInput } from "@/components/ui/field";
import { ThinkingDots } from "@/components/ui/spinner";
import { DifficultyPicker } from "@/components/quiz/difficulty-picker";
import { FormatPicker } from "@/components/quiz/format-picker";
import { IdeaBulb } from "@/components/illustrations";
import { requestQuizGeneration } from "@/modules/quizzing/features/generate-quiz/client";
import { quizRepository } from "@/modules/quizzing/infrastructure/local-storage-quiz-repository";
import { createQuiz } from "@/modules/quizzing/domain/quiz";
import type { Difficulty } from "@/modules/quizzing/domain/difficulty";
import type { QuizFormat } from "@/modules/quizzing/domain/quiz-format";

const KILN_MESSAGES = [
  "Throwing the clay…",
  "Shaping questions…",
  "Mixing the glaze…",
  "Firing the kiln…",
  "Cooling the rim…",
];

export function GenerateForm() {
  const router = useRouter();
  const [prompt, setPrompt] = useState("");
  const [title, setTitle] = useState("");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [formats, setFormats] = useState<QuizFormat[]>([
    "mcq",
    "true_false",
    "short_answer",
  ]);
  const [count, setCount] = useState(6);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    if (!loading) return;
    const id = setInterval(
      () => setMsgIndex((i) => (i + 1) % KILN_MESSAGES.length),
      1400,
    );
    return () => clearInterval(id);
  }, [loading]);

  async function handleGenerate() {
    if (prompt.trim().length < 3) {
      setError("Tell me a little more about the topic.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const { quiz: input } = await requestQuizGeneration({
        prompt: prompt.trim(),
        difficulty,
        formats,
        questionCount: count,
        title: title.trim() || undefined,
      });
      const quiz = createQuiz(input);
      await quizRepository.save(quiz);
      router.push(`/quizzes/${quiz.id}?fresh=1`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Try again.");
      setLoading(false);
    }
  }

  return (
    <div className="relative rounded-pebble border border-ink/10 bg-cream/85 p-6 shadow-paper md:p-8">
      <Field
        label="What should the quiz cover?"
        hint={`${prompt.length}/4000`}
        className="mb-6"
      >
        <TextArea
          value={prompt}
          maxLength={4000}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g. The causes and consequences of the French Revolution, focused on 1789–1799…"
          className="min-h-32"
        />
      </Field>

      <Field label="Title" hint="optional — we'll invent one if blank" className="mb-6">
        <TextInput
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Leave blank to let the model name it"
        />
      </Field>

      <div className="mb-6">
        <p className="mb-2 text-sm font-medium text-ink">Difficulty</p>
        <DifficultyPicker value={difficulty} onChange={setDifficulty} />
      </div>

      <div className="mb-6">
        <p className="mb-2 text-sm font-medium text-ink">
          Formats <span className="text-ink-faint">· mix freely</span>
        </p>
        <FormatPicker value={formats} onChange={setFormats} />
      </div>

      <div className="mb-8">
        <p className="mb-2 text-sm font-medium text-ink">How many questions?</p>
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setCount((c) => Math.max(1, c - 1))}
            className="!px-3"
            aria-label="Fewer questions"
          >
            −
          </Button>
          <span className="w-12 text-center font-display text-3xl font-bold">
            {count}
          </span>
          <Button
            variant="outline"
            size="sm"
            type="button"
            onClick={() => setCount((c) => Math.min(20, c + 1))}
            className="!px-3"
            aria-label="More questions"
          >
            +
          </Button>
          <input
            type="range"
            min={1}
            max={20}
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
            className="ml-2 flex-1 accent-clay"
          />
        </div>
      </div>

      <AnimatePresence>
        {error && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-4 rounded-2xl border border-clay/40 bg-clay-soft/30 px-4 py-3 text-sm text-ink"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>

      <Button
        variant="clay"
        size="lg"
        type="button"
        onClick={handleGenerate}
        disabled={loading}
        className="w-full"
      >
        {loading ? (
          <span className="flex items-center gap-3">
            <ThinkingDots /> {KILN_MESSAGES[msgIndex]}
          </span>
        ) : (
          <>
            <IdeaBulb className="h-5 w-5" /> Generate quiz
          </>
        )}
      </Button>
    </div>
  );
}
