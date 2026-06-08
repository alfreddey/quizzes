"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Field, Label, TextArea, TextInput } from "@/components/ui/field";
import { DifficultyPicker } from "@/components/quiz/difficulty-picker";
import { cn } from "@/lib/cn";
import {
  FORMAT_META,
  QUIZ_FORMATS,
  isObjective,
  type QuizFormat,
} from "@/modules/quizzing/domain/quiz-format";
import { createQuiz, type CreateQuizInput, type Quiz } from "@/modules/quizzing/domain/quiz";
import type { Difficulty } from "@/modules/quizzing/domain/difficulty";
import { newId } from "@/modules/quizzing/domain/ids";

interface Draft {
  key: string;
  format: QuizFormat;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  correctAnswer: string;
  explanation: string;
  rubric: string;
  points: number;
}

function emptyDraft(format: QuizFormat = "mcq"): Draft {
  const base: Draft = {
    key: newId("d"),
    format,
    prompt: "",
    options: [],
    correctOptionIndex: 0,
    correctAnswer: "",
    explanation: "",
    rubric: "",
    points: 10,
  };
  if (format === "mcq") return { ...base, options: ["", "", "", ""] };
  if (format === "true_false")
    return { ...base, options: ["True", "False"], correctOptionIndex: 0 };
  return base;
}

function quizToDrafts(quiz: Quiz): Draft[] {
  return quiz.questions.map((q) => ({
    key: q.id,
    format: q.format,
    prompt: q.prompt,
    options: q.options ?? [],
    correctOptionIndex: q.correctOptionIndex ?? 0,
    correctAnswer: q.correctAnswer ?? "",
    explanation: q.explanation ?? "",
    rubric: q.rubric ?? "",
    points: q.points,
  }));
}

function draftToInput(d: Draft): CreateQuizInput["questions"][number] {
  const meta = FORMAT_META[d.format];
  return {
    format: d.format,
    prompt: d.prompt,
    explanation: d.explanation || undefined,
    points: d.points,
    ...(meta.hasOptions
      ? { options: d.options, correctOptionIndex: d.correctOptionIndex }
      : isObjective(d.format)
        ? { correctAnswer: d.correctAnswer }
        : { correctAnswer: d.correctAnswer || undefined, rubric: d.rubric || undefined }),
  };
}

export function QuizEditor({
  initial,
  submitLabel = "Save quiz",
  onSubmit,
}: {
  initial?: Quiz;
  submitLabel?: string;
  onSubmit: (input: CreateQuizInput) => Promise<void>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    initial?.difficulty ?? "medium",
  );
  const [tags, setTags] = useState(initial?.tags.join(", ") ?? "");
  const [drafts, setDrafts] = useState<Draft[]>(
    initial ? quizToDrafts(initial) : [emptyDraft("mcq")],
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  function patch(key: string, next: Partial<Draft>) {
    setDrafts((ds) => ds.map((d) => (d.key === key ? { ...d, ...next } : d)));
  }

  function changeFormat(key: string, format: QuizFormat) {
    setDrafts((ds) =>
      ds.map((d) => {
        if (d.key !== key) return d;
        const fresh = emptyDraft(format);
        // Carry over prompt/explanation/points; reset the format-specific bits.
        return {
          ...fresh,
          key: d.key,
          prompt: d.prompt,
          explanation: d.explanation,
          points: d.points,
        };
      }),
    );
  }

  function addQuestion() {
    setDrafts((ds) => [...ds, emptyDraft("mcq")]);
  }

  function removeQuestion(key: string) {
    setDrafts((ds) => (ds.length === 1 ? ds : ds.filter((d) => d.key !== key)));
  }

  function move(key: string, dir: -1 | 1) {
    setDrafts((ds) => {
      const i = ds.findIndex((d) => d.key === key);
      const j = i + dir;
      if (j < 0 || j >= ds.length) return ds;
      const copy = [...ds];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });
  }

  async function handleSubmit() {
    setError(null);
    const input: CreateQuizInput = {
      title,
      description,
      topic: title,
      difficulty,
      tags: tags
        .split(/[,\n]/)
        .map((t) => t.trim())
        .filter(Boolean),
      questions: drafts.map(draftToInput),
      source: initial?.source ?? "manual",
    };

    try {
      // Validate against domain invariants before persisting.
      createQuiz(input);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please check the quiz fields.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(input);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save. Try again.");
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-pebble border border-ink/10 bg-cream/85 p-6 shadow-paper">
        <Field label="Title" className="mb-5">
          <TextInput
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The water cycle"
          />
        </Field>
        <Field label="Description" hint="optional" className="mb-5">
          <TextArea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="A sentence about what this quiz covers."
            className="min-h-20"
          />
        </Field>
        <div className="mb-5">
          <Label>Difficulty</Label>
          <DifficultyPicker value={difficulty} onChange={setDifficulty} />
        </div>
        <Field label="Tags" hint="comma separated">
          <TextInput
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="science, water, ecology"
          />
        </Field>
      </div>

      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {drafts.map((d, i) => (
            <motion.div
              key={d.key}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="rounded-pebble border border-ink/10 bg-cream/80 p-5 shadow-paper"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <span className="font-display text-lg font-bold text-ink-soft">
                  Question {i + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => move(d.key, -1)}
                    className="rounded-full px-2 py-1 text-ink-soft hover:bg-ink/5"
                    aria-label="Move up"
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    onClick={() => move(d.key, 1)}
                    className="rounded-full px-2 py-1 text-ink-soft hover:bg-ink/5"
                    aria-label="Move down"
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuestion(d.key)}
                    className="rounded-full px-2 py-1 text-ink-soft hover:bg-clay/10 hover:text-clay"
                    aria-label="Remove question"
                  >
                    ✕
                  </button>
                </div>
              </div>

              <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto]">
                <div>
                  <Label>Format</Label>
                  <select
                    value={d.format}
                    onChange={(e) => changeFormat(d.key, e.target.value as QuizFormat)}
                    className="w-full rounded-2xl border-2 border-ink/12 bg-cream/80 px-4 py-3 text-ink focus:border-clay focus:outline-none"
                  >
                    {QUIZ_FORMATS.map((f) => (
                      <option key={f} value={f}>
                        {FORMAT_META[f].label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-28">
                  <Label>Points</Label>
                  <TextInput
                    type="number"
                    min={1}
                    value={d.points}
                    onChange={(e) =>
                      patch(d.key, { points: Math.max(1, Number(e.target.value) || 1) })
                    }
                  />
                </div>
              </div>

              <Field label="Question" className="mb-4">
                <TextArea
                  value={d.prompt}
                  onChange={(e) => patch(d.key, { prompt: e.target.value })}
                  placeholder={
                    d.format === "scenario"
                      ? "Describe the scenario the taker must reason through…"
                      : "Write the question…"
                  }
                  className="min-h-20"
                />
              </Field>

              {/* Format-specific fields */}
              {d.format === "true_false" ? (
                <div className="mb-4">
                  <Label>Correct answer</Label>
                  <div className="flex gap-3">
                    {["True", "False"].map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => patch(d.key, { correctOptionIndex: idx })}
                        className={cn(
                          "flex-1 rounded-2xl border-2 px-4 py-3 font-medium transition-colors",
                          d.correctOptionIndex === idx
                            ? "border-moss bg-moss-soft/40"
                            : "border-ink/12 bg-cream/60 hover:border-ink/30",
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : FORMAT_META[d.format].hasOptions ? (
                <OptionsEditor draft={d} onPatch={(next) => patch(d.key, next)} />
              ) : isObjective(d.format) ? (
                <Field label="Correct answer (exact)" className="mb-4">
                  <TextInput
                    value={d.correctAnswer}
                    onChange={(e) => patch(d.key, { correctAnswer: e.target.value })}
                    placeholder="e.g. 42"
                  />
                </Field>
              ) : (
                <>
                  <Field label="Model answer" className="mb-4">
                    <TextArea
                      value={d.correctAnswer}
                      onChange={(e) => patch(d.key, { correctAnswer: e.target.value })}
                      placeholder="A strong reference answer the AI grades against."
                      className="min-h-16"
                    />
                  </Field>
                  <Field label="Rubric" hint="what earns full credit" className="mb-4">
                    <TextArea
                      value={d.rubric}
                      onChange={(e) => patch(d.key, { rubric: e.target.value })}
                      placeholder="Award credit for mentioning X, Y, and Z."
                      className="min-h-16"
                    />
                  </Field>
                </>
              )}

              <Field label="Explanation" hint="shown after grading">
                <TextInput
                  value={d.explanation}
                  onChange={(e) => patch(d.key, { explanation: e.target.value })}
                  placeholder="Why this is the answer."
                />
              </Field>
            </motion.div>
          ))}
        </AnimatePresence>

        <Button variant="outline" type="button" onClick={addQuestion} className="w-full">
          + Add question
        </Button>
      </div>

      {error && (
        <p className="rounded-2xl border border-clay/40 bg-clay-soft/30 px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3">
        <Button variant="clay" size="lg" type="button" onClick={handleSubmit} disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </Button>
      </div>
    </div>
  );
}

function OptionsEditor({
  draft,
  onPatch,
}: {
  draft: Draft;
  onPatch: (next: Partial<Draft>) => void;
}) {
  function setOption(i: number, value: string) {
    const options = [...draft.options];
    options[i] = value;
    onPatch({ options });
  }
  function addOption() {
    if (draft.options.length >= 6) return;
    onPatch({ options: [...draft.options, ""] });
  }
  function removeOption(i: number) {
    if (draft.options.length <= 2) return;
    const options = draft.options.filter((_, idx) => idx !== i);
    const correctOptionIndex = Math.min(draft.correctOptionIndex, options.length - 1);
    onPatch({ options, correctOptionIndex });
  }

  return (
    <div className="mb-4">
      <Label hint="tap the circle to mark the correct one">Options</Label>
      <div className="space-y-2">
        {draft.options.map((opt, i) => (
          <div key={i} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPatch({ correctOptionIndex: i })}
              aria-label={`Mark option ${i + 1} correct`}
              className={cn(
                "h-6 w-6 shrink-0 rounded-full border-2 transition-colors",
                draft.correctOptionIndex === i
                  ? "border-moss bg-moss"
                  : "border-ink/30 bg-transparent hover:border-ink/60",
              )}
            />
            <TextInput
              value={opt}
              onChange={(e) => setOption(i, e.target.value)}
              placeholder={`Option ${i + 1}`}
              className="py-2"
            />
            <button
              type="button"
              onClick={() => removeOption(i)}
              className="rounded-full px-2 py-1 text-ink-soft hover:text-clay"
              aria-label="Remove option"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      {draft.options.length < 6 && (
        <button
          type="button"
          onClick={addOption}
          className="mt-2 text-sm font-medium text-clay hover:underline"
        >
          + add option
        </button>
      )}
    </div>
  );
}
