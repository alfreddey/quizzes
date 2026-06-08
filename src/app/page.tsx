import { HomeHero } from "@/components/home/home-hero";
import { RecentQuizzes } from "@/components/home/recent-quizzes";
import {
  KineticTimeline,
  type TimelineStation,
} from "@/components/timeline/kinetic-timeline";

const STATIONS: TimelineStation[] = [
  {
    index: "01",
    title: "Describe it",
    blurb:
      "Type a sentence about anything — “the French Revolution” or “React hooks”. That prompt is your raw clay.",
    href: "/create",
    cta: "Start a prompt",
    accent: "clay",
    glyph: "✶",
  },
  {
    index: "02",
    title: "Calibrate difficulty",
    blurb:
      "Gentle, balanced, spicy, or formidable — the generator tunes cognitive load to match the level you pick.",
    href: "/create",
    cta: "Pick a level",
    accent: "ochre",
    glyph: "◑",
  },
  {
    index: "03",
    title: "Mix the formats",
    blurb:
      "MCQ, true/false, math, Q&A, scenarios, problem statements — blend as many as you like in one quiz.",
    href: "/create",
    cta: "Choose formats",
    accent: "moss",
    glyph: "◈",
  },
  {
    index: "04",
    title: "Take it",
    blurb:
      "Answer at your own pace with playful, tactile interactions. Objective items grade instantly.",
    href: "/quizzes",
    cta: "Open the library",
    accent: "indigo",
    glyph: "✎",
  },
  {
    index: "05",
    title: "See your score",
    blurb:
      "Open-ended answers get graded by AI against a rubric. Watch your score wind up, then review every answer.",
    href: "/quizzes",
    cta: "Score yourself",
    accent: "rose",
    glyph: "★",
  },
];

export default function HomePage() {
  return (
    <div>
      <HomeHero />

      <section className="relative py-16">
        <div className="mx-auto max-w-5xl px-5 text-center">
          <h2 className="font-display text-4xl font-bold tracking-tight">
            From a sentence to a score
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-ink-soft">
            Five stations on the kinetic timeline — scroll the spine to follow
            the whole journey.
          </p>
        </div>
        <div className="mt-12">
          <KineticTimeline stations={STATIONS} />
        </div>
      </section>

      <RecentQuizzes />
    </div>
  );
}
