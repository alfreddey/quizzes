"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { FORMAT_ACCENT, type Accent } from "@/components/ui/chip";
import {
  FORMAT_META,
  QUIZ_FORMATS,
  type QuizFormat,
} from "@/modules/quizzing/domain/quiz-format";

const SELECTED: Record<Accent, string> = {
  moss: "border-moss bg-moss-soft/40",
  ochre: "border-ochre bg-ochre-soft/40",
  clay: "border-clay bg-clay-soft/40",
  indigo: "border-indigo bg-indigo-soft/40",
  rose: "border-rose bg-rose-soft/40",
};

export function FormatPicker({
  value,
  onChange,
}: {
  value: QuizFormat[];
  onChange: (formats: QuizFormat[]) => void;
}) {
  function toggle(format: QuizFormat) {
    if (value.includes(format)) {
      // Keep at least one format selected.
      if (value.length === 1) return;
      onChange(value.filter((f) => f !== format));
    } else {
      onChange([...value, format]);
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {QUIZ_FORMATS.map((format) => {
        const meta = FORMAT_META[format];
        const active = value.includes(format);
        const accent = FORMAT_ACCENT[format];
        return (
          <motion.button
            key={format}
            type="button"
            onClick={() => toggle(format)}
            whileTap={{ scale: 0.96 }}
            aria-pressed={active}
            className={cn(
              "flex items-start gap-2.5 rounded-2xl border-2 p-3 text-left transition-colors",
              active
                ? SELECTED[accent]
                : "border-ink/12 bg-cream/60 hover:border-ink/30",
            )}
          >
            <span className="mt-0.5 text-lg" aria-hidden>
              {meta.glyph}
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">
                {meta.label}
              </span>
              <span className="mt-0.5 block text-xs leading-snug text-ink-soft">
                {meta.grading === "ai" ? "AI-graded" : "auto-graded"}
              </span>
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}
