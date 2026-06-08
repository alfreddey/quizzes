import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { DIFFICULTY_META, type Difficulty } from "@/modules/quizzing/domain/difficulty";
import { FORMAT_META, type QuizFormat } from "@/modules/quizzing/domain/quiz-format";

export type Accent = "moss" | "ochre" | "clay" | "indigo" | "rose";

const ACCENT_SURFACE: Record<Accent, string> = {
  moss: "bg-moss-soft/55 border-moss/40",
  ochre: "bg-ochre-soft/55 border-ochre/40",
  clay: "bg-clay-soft/55 border-clay/40",
  indigo: "bg-indigo-soft/55 border-indigo/40",
  rose: "bg-rose-soft/55 border-rose/40",
};

const ACCENT_DOT: Record<Accent, string> = {
  moss: "bg-moss",
  ochre: "bg-ochre",
  clay: "bg-clay",
  indigo: "bg-indigo",
  rose: "bg-rose",
};

/** UI-side mapping of formats to palette accents (purely cosmetic). */
export const FORMAT_ACCENT: Record<QuizFormat, Accent> = {
  mcq: "indigo",
  true_false: "moss",
  math: "clay",
  short_answer: "ochre",
  scenario: "rose",
  problem_statement: "indigo",
};

interface ChipProps {
  accent?: Accent;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}

export function Chip({ accent = "ochre", dot = false, className, children }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium text-ink",
        ACCENT_SURFACE[accent],
        className,
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", ACCENT_DOT[accent])} />}
      {children}
    </span>
  );
}

export function DifficultyChip({ difficulty }: { difficulty: Difficulty }) {
  const meta = DIFFICULTY_META[difficulty];
  return (
    <Chip accent={meta.accent} dot>
      {meta.label}
    </Chip>
  );
}

export function FormatChip({ format }: { format: QuizFormat }) {
  const meta = FORMAT_META[format];
  return (
    <Chip accent={FORMAT_ACCENT[format]}>
      <span aria-hidden>{meta.glyph}</span>
      {meta.short}
    </Chip>
  );
}

export function Tag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-ink/5 px-2.5 py-0.5 text-xs text-ink-soft">
      #{children}
    </span>
  );
}
