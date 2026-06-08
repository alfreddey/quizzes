"use client";

import { animate } from "motion/react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/** Animated count-up number. */
export function CountUp({
  to,
  duration = 1.1,
  suffix = "",
  className,
}: {
  to: number;
  duration?: number;
  suffix?: string;
  className?: string;
}) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const controls = animate(0, to, {
      duration,
      ease: "easeOut",
      onUpdate: (v) => setValue(v),
    });
    return () => controls.stop();
  }, [to, duration]);
  return (
    <span className={className}>
      {Math.round(value)}
      {suffix}
    </span>
  );
}

/** Linear progress bar (0–100), with a spring fill. */
export function ProgressBar({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <div className={cn("h-2.5 w-full overflow-hidden rounded-full bg-ink/10", className)}>
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-clay via-ochre to-moss"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 22 }}
      />
    </div>
  );
}

/** Circular score dial with an animated arc and a count-up percentage. */
export function ScoreRing({
  percentage,
  size = 168,
  label,
}: {
  percentage: number;
  size?: number;
  label?: string;
}) {
  const radius = (size - 18) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--color-clay)" />
            <stop offset="55%" stopColor="var(--color-ochre)" />
            <stop offset="100%" stopColor="var(--color-moss)" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-ink)"
          strokeOpacity={0.1}
          strokeWidth={14}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#scoreGrad)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-4xl font-bold text-ink">
            <CountUp to={clamped} suffix="%" />
          </div>
          {label && <div className="text-xs uppercase tracking-wide text-ink-soft">{label}</div>}
        </div>
      </div>
    </div>
  );
}
