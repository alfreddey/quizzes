import { createQuiz, type CreateQuizInput, type Quiz } from "../../domain/quiz";

/**
 * Hand-authored starter quizzes. Lets a brand-new (empty) library demonstrate
 * every format and difficulty without needing the generator. Triggered
 * explicitly by the user — never written silently.
 */
const STARTERS: CreateQuizInput[] = [
  {
    title: "Our Solar System, gently",
    description: "A warm-up tour of the planets, the Sun, and a few moons.",
    topic: "the solar system",
    difficulty: "easy",
    source: "manual",
    tags: ["space", "astronomy", "science"],
    questions: [
      {
        format: "mcq",
        prompt: "Which planet is closest to the Sun?",
        options: ["Venus", "Mercury", "Mars", "Earth"],
        correctOptionIndex: 1,
        explanation: "Mercury orbits nearest the Sun, at about 58 million km.",
        points: 8,
      },
      {
        format: "true_false",
        prompt: "The Sun is a star.",
        options: ["True", "False"],
        correctOptionIndex: 0,
        explanation: "The Sun is a G-type main-sequence star.",
        points: 8,
      },
      {
        format: "math",
        prompt: "If Mars has 2 moons and Jupiter has 95, how many moons in total?",
        correctAnswer: "97",
        explanation: "2 + 95 = 97.",
        points: 8,
      },
      {
        format: "short_answer",
        prompt: "In one sentence, why do we have seasons on Earth?",
        correctAnswer: "Because Earth's axis is tilted, changing how directly sunlight hits each hemisphere through the year.",
        rubric: "Credit answers mentioning Earth's axial tilt and the changing angle/intensity of sunlight.",
        explanation: "Seasons come from axial tilt, not distance from the Sun.",
        points: 8,
      },
    ],
  },
  {
    title: "JavaScript closures, the spicy cut",
    description: "Scope, capture, and the classic gotchas that trip up interviews.",
    topic: "javascript closures",
    difficulty: "hard",
    source: "manual",
    tags: ["javascript", "programming", "closures"],
    questions: [
      {
        format: "mcq",
        prompt:
          "What does a closure capture?",
        options: [
          "A copy of variable values at creation time",
          "A live reference to variables in its lexical scope",
          "Only global variables",
          "Nothing — functions are stateless",
        ],
        correctOptionIndex: 1,
        explanation:
          "A closure keeps a live reference to the variables in the scope where it was defined.",
        points: 12,
      },
      {
        format: "scenario",
        prompt:
          "You loop with `var i` from 0 to 2, pushing `() => console.log(i)` into an array, then call them all. What logs, and how would you fix it to log 0,1,2?",
        correctAnswer:
          "All three log 3 because `var i` is function-scoped and shared. Use `let i` (block-scoped per iteration) or an IIFE capturing i.",
        rubric:
          "Full credit for explaining the shared `var` binding logging 3 each time AND a correct fix (let, or IIFE/bind).",
        explanation:
          "`var` shares one binding; `let` creates a fresh binding each iteration.",
        points: 14,
      },
      {
        format: "true_false",
        prompt: "Closures can cause memory to be retained longer than expected.",
        options: ["True", "False"],
        correctOptionIndex: 0,
        explanation:
          "Captured variables stay alive as long as the closure is reachable.",
        points: 10,
      },
      {
        format: "problem_statement",
        prompt:
          "Design a `makeCounter()` factory returning increment/decrement/value functions that share private state. Outline your approach.",
        correctAnswer:
          "Define a local `count` inside makeCounter and return an object of closures that read/modify `count`; the variable stays private via the closure.",
        rubric:
          "Credit a private variable inside the factory plus returned closures sharing it, with no external access to the state.",
        explanation: "Closures are the canonical way to model private state in JS.",
        points: 14,
      },
    ],
  },
  {
    title: "Everyday arithmetic warm-ups",
    description: "Quick mental-math reps to start the day.",
    topic: "mental arithmetic",
    difficulty: "medium",
    source: "manual",
    tags: ["math", "arithmetic", "warmup"],
    questions: [
      {
        format: "math",
        prompt: "A shirt costs $40 with 25% off. What's the sale price in dollars?",
        correctAnswer: "30",
        explanation: "25% of 40 is 10; 40 − 10 = 30.",
        points: 10,
      },
      {
        format: "math",
        prompt: "What is 7 × 8?",
        correctAnswer: "56",
        explanation: "7 × 8 = 56.",
        points: 10,
      },
      {
        format: "mcq",
        prompt: "Which fraction is largest?",
        options: ["1/2", "2/5", "3/8", "5/12"],
        correctOptionIndex: 0,
        explanation: "1/2 = 0.50, larger than 0.40, 0.375, and ~0.417.",
        points: 10,
      },
      {
        format: "math",
        prompt: "Round 3.14159 to two decimal places.",
        correctAnswer: "3.14",
        explanation: "The third decimal (1) rounds down.",
        points: 10,
      },
    ],
  },
];

/** Persists the starter quizzes via the provided save function. Returns count. */
export async function seedStarterQuizzes(
  save: (quiz: Quiz) => Promise<void>,
): Promise<number> {
  const quizzes = STARTERS.map(createQuiz);
  for (const quiz of quizzes) await save(quiz);
  return quizzes.length;
}
