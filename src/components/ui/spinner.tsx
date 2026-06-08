"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

/** A slowly tumbling organic ring — used for inline loading. */
export function Spinner({ className }: { className?: string }) {
  return (
    <motion.span
      className={cn("inline-block h-5 w-5", className)}
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, ease: "linear", duration: 1.1 }}
    >
      <svg viewBox="0 0 24 24" className="h-full w-full">
        <circle
          cx="12"
          cy="12"
          r="9"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="38 20"
          opacity={0.85}
        />
      </svg>
    </motion.span>
  );
}

/** Three kneading dots — used while the model is "thinking". */
export function ThinkingDots({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-end gap-1.5", className)}>
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-2.5 w-2.5 rounded-full bg-current"
          animate={{ y: [0, -7, 0], opacity: [0.4, 1, 0.4] }}
          transition={{
            repeat: Infinity,
            duration: 0.9,
            delay: i * 0.15,
            ease: "easeInOut",
          }}
        />
      ))}
    </span>
  );
}
