"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import type { Accent } from "@/components/ui/chip";
import {
  DIFFICULTIES,
  DIFFICULTY_META,
  type Difficulty,
} from "@/modules/quizzing/domain/difficulty";

const SELECTED: Record<Accent, string> = {
  moss: "border-moss bg-moss-soft/40",
  ochre: "border-ochre bg-ochre-soft/40",
  clay: "border-clay bg-clay-soft/40",
  indigo: "border-indigo bg-indigo-soft/40",
  rose: "border-rose bg-rose-soft/40",
};

export function DifficultyPicker({
  value,
  onChange,
}: {
  value: Difficulty;
  onChange: (d: Difficulty) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {DIFFICULTIES.map((d) => {
        const meta = DIFFICULTY_META[d];
        const active = value === d;
        return (
          <motion.button
            key={d}
            type="button"
            onClick={() => onChange(d)}
            whileTap={{ scale: 0.96 }}
            className={cn(
              "relative rounded-2xl border-2 p-3 text-left transition-colors",
              active
                ? SELECTED[meta.accent]
                : "border-ink/12 bg-cream/60 hover:border-ink/30",
            )}
          >
            <div className="font-display text-base font-bold text-ink">
              {meta.label}
            </div>
            <div className="mt-0.5 text-xs leading-snug text-ink-soft">
              {meta.blurb}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}
