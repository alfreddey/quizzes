"use client";

import { motion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

interface CardProps extends Omit<ComponentProps<typeof motion.div>, "ref"> {
  /** Lift + tilt slightly on hover. */
  interactive?: boolean;
  children: ReactNode;
}

/**
 * A paper card with an organic pebble radius and soft layered shadow. The
 * deliberately uneven corner radii are what make it feel hand-cut.
 */
export function Card({ interactive, className, children, ...props }: CardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 220, damping: 26 }}
      whileHover={
        interactive ? { y: -6, rotate: -0.5, transition: { type: "spring", stiffness: 300 } } : undefined
      }
      className={cn(
        "rounded-pebble border border-ink/10 bg-cream/80 p-6 shadow-paper backdrop-blur-sm",
        interactive && "cursor-pointer hover:shadow-paper-lg",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
