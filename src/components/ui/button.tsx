"use client";

import { motion } from "motion/react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Variant = "solid" | "clay" | "outline" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-cream hover:bg-clay shadow-paper",
  clay: "bg-clay text-cream hover:bg-ink shadow-paper",
  outline: "border-2 border-ink/15 bg-cream/70 text-ink hover:border-ink/50",
  ghost: "text-ink hover:bg-ink/5",
};

const sizes: Record<Size, string> = {
  sm: "px-4 py-1.5 text-sm",
  md: "px-6 py-2.5 text-base",
  lg: "px-8 py-3.5 text-lg",
};

/** Shared pill styling — reused by `<Link>`s that should look like buttons. */
export function buttonClasses(variant: Variant = "solid", size: Size = "md") {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium",
    "transition-colors duration-200 select-none disabled:opacity-50 disabled:pointer-events-none",
    variants[variant],
    sizes[size],
  );
}

interface ButtonProps extends ComponentProps<typeof motion.button> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "solid",
  size = "md",
  className,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.03, rotate: -0.6 }}
      whileTap={{ scale: 0.96, rotate: 0.4 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
      className={cn(buttonClasses(variant, size), className)}
      {...props}
    />
  );
}
