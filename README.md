# Quizzez

Turn a sentence into a quiz you can actually take. Describe a topic, pick a
difficulty, choose your formats (MCQ, true/false, math, Q&A, scenario, problem
statement), then take it and get scored — with AI grading for open-ended
answers.

Built with **Next.js (App Router) + React + TypeScript + Tailwind v4 + Framer
Motion**, with **Gemini** (via the Vercel AI SDK) doing generation and grading.
Quizzes persist in the browser via **localStorage** — no account, no database.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional — add a Gemini key to go live
npm run dev                  # http://localhost:3000
```

Without a key the app runs in **sample mode**: generation uses a built-in
deterministic generator and open-ended answers are graded heuristically, so the
entire flow works offline. Add a key to `.env.local` to switch to real Gemini:

```
GOOGLE_GENERATIVE_AI_API_KEY=your_key_here
```

Get a free key at <https://aistudio.google.com/apikey>.

## Features

- **Generate from a prompt** — Gemini authors a quiz to your spec.
- **CRUD** — create (AI or by hand), read, edit, and delete quizzes.
- **Search & filter** — by text, difficulty, format, and origin.
- **Difficulty levels** — gentle → formidable, calibrated into generation.
- **Multiple formats** — MCQ, true/false, math, Q&A, scenario, problem
  statement; mix freely in one quiz.
- **Take & score** — objective questions grade instantly; open-ended answers
  are graded by AI against a rubric. Animated score + full answer review.

## Architecture — modular monolith · vertical slice · DDD

One bounded context (**Quizzing**) under `src/modules/quizzing/`:

```
domain/          Pure, isomorphic kernel — Quiz aggregate, Question, Difficulty,
                 QuizFormat, Attempt, and the deterministic scoring rules.
application/     Ports (interfaces): QuizRepository, QuizGenerator, AnswerGrader.
infrastructure/  Adapters: localStorage repository; Gemini + mock AI adapters,
                 chosen by a composition root.
features/        Vertical slices — generate-quiz, grade-attempt, manage-quizzes.
                 Each owns its use case, request validation, and client transport.
```

The UI (`src/components/`, `src/app/`) depends inward on the domain and the
feature slices; nothing in the domain depends outward. Swapping localStorage for
a server database, or Gemini for another provider, is a single-adapter change.

- **Next.js routes** (`src/app/api/*`) are thin — they parse, delegate to a
  slice use case, and map errors. Server-only AI work stays behind them so the
  API key never reaches the client.
- **Persistence is client-side** (localStorage), so generation returns
  un-persisted domain input and the client owns identity + storage.

## Design

A wabi-sabi visual language: warm washi-paper ground, soft ink, playful earthen
accents and gradients, hand-drawn SVG illustrations, organic asymmetric shapes,
paper grain, and pervasive micro-interactions (Framer Motion). The home page's
primary navigation is an experimental **kinetic timeline index** whose spine
fills as you scroll.
