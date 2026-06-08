"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/button";
import type { Accent } from "@/components/ui/chip";

export interface TimelineStation {
  index: string;
  title: string;
  blurb: string;
  href: string;
  cta: string;
  accent: Accent;
  glyph: ReactNode;
}

const NODE_BG: Record<Accent, string> = {
  moss: "bg-moss",
  ochre: "bg-ochre",
  clay: "bg-clay",
  indigo: "bg-indigo",
  rose: "bg-rose",
};

const CARD_TINT: Record<Accent, string> = {
  moss: "from-moss-soft/40",
  ochre: "from-ochre-soft/40",
  clay: "from-clay-soft/40",
  indigo: "from-indigo-soft/40",
  rose: "from-rose-soft/40",
};

/**
 * The kinetic timeline index — the app's experimental primary navigation.
 * A central spine fills as you scroll, a bead rides the progress, and each
 * "station" swings in from its side. Stations link to the core journeys.
 */
export function KineticTimeline({ stations }: { stations: TimelineStation[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.6", "end 0.4"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 70, damping: 22 });
  const beadTop = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative mx-auto max-w-5xl px-5">
      {/* Spine track */}
      <div className="pointer-events-none absolute bottom-0 top-0 left-6 w-1 -translate-x-1/2 rounded-full bg-ink/10 md:left-1/2" />
      {/* Spine fill (grows with scroll) */}
      <motion.div
        style={{ scaleY: progress }}
        className="pointer-events-none absolute bottom-0 top-0 left-6 w-1 origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-clay via-ochre to-moss md:left-1/2"
      />
      {/* Traveling bead */}
      <motion.div
        style={{ top: beadTop }}
        className="pointer-events-none absolute left-6 z-10 -translate-x-1/2 -translate-y-1/2 md:left-1/2"
      >
        <span className="block h-5 w-5 rounded-full border-2 border-cream bg-ink shadow-paper" />
        <span className="absolute inset-0 -z-10 h-5 w-5 animate-ping rounded-full bg-clay/40" />
      </motion.div>

      <ol className="space-y-16 py-6 md:space-y-24">
        {stations.map((station, i) => {
          const left = i % 2 === 0;
          return (
            <li
              key={station.index}
              className="relative grid grid-cols-1 items-center md:grid-cols-2 md:gap-16"
            >
              {/* Node on the spine */}
              <motion.span
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ type: "spring", stiffness: 300, damping: 16 }}
                className={cn(
                  "absolute left-6 top-10 z-10 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-blob text-cream shadow-paper md:left-1/2 md:top-1/2 md:-translate-y-1/2",
                  NODE_BG[station.accent],
                )}
              >
                <span className="text-lg">{station.glyph}</span>
              </motion.span>

              {/* Card — alternating side on md+ */}
              <motion.div
                initial={{ opacity: 0, x: left ? -40 : 40, rotate: left ? -2 : 2 }}
                whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ type: "spring", stiffness: 200, damping: 24 }}
                className={cn(
                  "ml-16 md:ml-0",
                  left
                    ? "md:col-start-1 md:text-right"
                    : "md:col-start-2",
                )}
              >
                <Link
                  href={station.href}
                  className={cn(
                    "group block rounded-pebble border border-ink/10 bg-gradient-to-br to-cream/90 p-6 shadow-paper transition-shadow hover:shadow-paper-lg",
                    CARD_TINT[station.accent],
                  )}
                >
                  <div
                    className={cn(
                      "font-display text-5xl font-bold text-ink/15",
                      left && "md:text-right",
                    )}
                  >
                    {station.index}
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-bold text-ink">
                    {station.title}
                  </h3>
                  <p className="mt-2 text-ink-soft">{station.blurb}</p>
                  <span
                    className={cn(
                      "mt-4 inline-flex",
                      left && "md:flex-row-reverse",
                    )}
                  >
                    <span className={buttonClasses("outline", "sm")}>
                      {station.cta}
                      <span className="transition-transform group-hover:translate-x-1">
                        →
                      </span>
                    </span>
                  </span>
                </Link>
              </motion.div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
