"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { buttonClasses } from "@/components/ui/button";
import { HeroScene, Squiggle, Sparkle } from "@/components/illustrations";
import { AiStatusBadge } from "@/components/ai-status-badge";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
};

export function HomeHero() {
  return (
    <section className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 pb-10 pt-16 md:grid-cols-2 md:pt-24">
      <div>
        <motion.div {...fadeUp} transition={{ duration: 0.5 }}>
          <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-cream/70 px-3 py-1 text-xs font-medium text-ink-soft">
            <Sparkle className="h-3.5 w-3.5 text-ochre" />
            Quizzes, hand-thrown from a sentence
          </span>
        </motion.div>

        <motion.h1
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-5 font-display text-5xl font-bold leading-[0.98] tracking-tight md:text-6xl"
        >
          Turn a <span className="text-gradient">prompt</span> into a
          <br />
          quiz you can actually take.
        </motion.h1>

        <motion.div
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="relative mt-2 h-6 w-48 text-clay"
        >
          <Squiggle className="h-6 w-48" />
        </motion.div>

        <motion.p
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.16 }}
          className="mt-5 max-w-md text-lg text-ink-soft"
        >
          Describe a topic, pick a difficulty, choose your formats — MCQ,
          scenario, Q&amp;A, math and more. Take it, and get scored with real
          feedback.
        </motion.p>

        <motion.div
          {...fadeUp}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-8 flex flex-wrap items-center gap-3"
        >
          <Link href="/create" className={buttonClasses("clay", "lg")}>
            Generate a quiz
          </Link>
          <Link href="/quizzes" className={buttonClasses("outline", "lg")}>
            Browse the library
          </Link>
          <AiStatusBadge className="md:hidden" />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 }}
        className="relative mx-auto w-full max-w-md"
      >
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
        >
          <HeroScene className="h-auto w-full drop-shadow-[0_20px_40px_rgba(42,37,33,0.18)]" />
        </motion.div>
      </motion.div>
    </section>
  );
}
